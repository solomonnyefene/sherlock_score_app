import React from 'react';
import get from 'lodash/get';
import qs from 'qs';
import { injectStores } from 'lib/stores';
import { observer } from 'mobx-react';

import Button from 'components/button_with_icon';
import Filter from '../breakdown/breakdown_filters';
import GlobalSearch from 'features/global_search/containers/index';
import GroupButton from 'components/group_button';
import Metrics from '../metrics/metrics';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import Spreadsheet from '../spreadsheet/spreadsheet';
import Subheading from 'components/subheading';
import styles from './activation_details.module.scss';
import { ConfigureProfileButton } from 'components/configure_profile_button';
import { percentage } from 'util/format';

const spreadsheetInitialData = {
  criteriaData: [{ id: 0, percentage: 0 }]
};

const initialMetricsData = {
  totalAccounts: null,
  averageActivation: null,
  barData: []
};

const ACCOUNT = 'account';
const USERS = 'user';

const stores = {
  activationsStore: 'activationsStore',
  scoresStore: 'scoresStore',
  segmentsStore: 'segmentsStore'
};

@injectStores(stores)
@observer
class ActivationDetails extends React.Component {
  constructor(props) {
    super(props);

    const showSettings = get(props, 'location.state.configureAccounts', false);

    this.state = {
      loading: false,
      scope: ACCOUNT,
      menuOpen: true,
      showCreateSegment: false,
      showFilters: false,
      showSettings,
      detailsData: null,
      selectedSegment: null,
      offset: 0,
      facets: null,
      sort: null
    };
  }

  componentDidMount() {
    const { scope } = this.state;
    const {
      detailsFilter,
      initialDetailsFilterSegment
    } = this.props.activationsStore.activations;

    this.setState({ selectedSegment: initialDetailsFilterSegment }, () =>
      this.fetchData(detailsFilter[scope])
    );
  }

  fetchData = async filter => {
    const { detailsFilterSegment } = this.props.activationsStore.activations;
    const { scope, offset, sort, facets } = this.state;
    const {
      scoresStore: { currentScoreId }
    } = this.props;

    this.setState({ loading: true });

    let URL = `/app/scores/${currentScoreId}/activation_detail?scope=${scope}&limit=20&offset=${offset}`;

    if (filter) {
      const reqFilter = {
        steps: filter.steps
      };

      const operands = filter.filter && filter.filter.operands;
      if (operands && operands.length) {
        reqFilter.filter = filter.filter;
      }

      URL = `${URL}&${qs.stringify(reqFilter, {
        encode: false,
        arrayFormat: 'brackets'
      })}`;
    }

    if (sort) {
      const { by, order } = sort;

      URL = `${URL}&by=${by}&order=${order}`;
    }

    if (facets) {
      const _facets = {
        facets: { activation_rate: facets }
      };

      URL = `${URL}&${qs.stringify(_facets, {
        encode: false,
        arrayFormat: 'brackets'
      })}`;
    }

    const response = await fetch(URL);

    const data = await response.json();
    await this.setState({
      detailsData: data,
      loading: false,
      selectedSegment: detailsFilterSegment[scope]
    });
  };

  registerResetFn = fn => {
    this.resetPagination = fn;
  };

  handleScopeChange = async scope => {
    const {
      detailsFilter,
      initialDetailsFilterSegment,
      resetDetailsSegment
    } = this.props.activationsStore.activations;

    resetDetailsSegment(scope);
    this.setState(
      {
        scope,
        selectedSegment: initialDetailsFilterSegment
      },
      () => this.fetchData(detailsFilter[scope])
    );
  };

  onClickApply = (filters, segment, count) => {
    const {
      setDetailsFilter,
      setDetailsFilterSegment,
      setCount
    } = this.props.activationsStore.activations;

    const { scope } = this.state;

    setDetailsFilter(filters, scope);
    setDetailsFilterSegment(segment, scope);
    setCount(count, scope);
    this.fetchData(filters);
  };

  onClickClear = () => {
    this.props.activationsStore.activations.resetDetailsFilter();
    this.fetchData();
  };

  handleSpreadsheetChange = facets => {
    const { scope } = this.state;
    const { detailsFilter } = this.props.activationsStore.activations;

    this.setState({ facets }, () => this.fetchData(detailsFilter[scope]));
  };

  handleSort = sort => {
    const { scope } = this.state;
    const { detailsFilter } = this.props.activationsStore.activations;

    this.setState({ sort }, () => this.fetchData(detailsFilter[scope]));
  };

  handleOffset = offset => {
    this.setState({ offset }, () => this.fetchData());
  };

  getHeaderActions = () => {
    const { product } = this.props;

    return (
      <>
        <GlobalSearch product={product} />
        <ConfigureProfileButton />
      </>
    );
  };

  renderHeader = () => {
    const { scope } = this.state;

    return (
      <div
        css={{
          alignItems: 'center',
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 30
        }}
      >
        <Subheading>Activation details</Subheading>
        <GroupButton
          onClick={this.handleScopeChange}
          value={scope}
          buttons={[
            { title: 'Accounts', value: ACCOUNT },
            { title: 'Users', value: USERS }
          ]}
        />
      </div>
    );
  };

  render() {
    const {
      product,
      location: { search },
      scoresStore: {
        currentScoreId,
        currentScore: { name }
      },
      activationsStore: {
        activations: { detailsFilter, count }
      }
    } = this.props;

    const { scope, selectedSegment, offset } = this.state;

    const headerActions = displaySettings ? (
      <CloseButton onClick={this.closeSettings} />
    ) : (
      this.getHeaderActions()
    );

    const handleMetricsData = () => {
      const { detailsData } = this.state;

      if (detailsData) {
        const { total, distribution, average_activation_rate } = detailsData;

        const metricsData = {
          totalAccounts: total,
          averageActivation: percentage(Number(average_activation_rate)),
          barData: Object.keys(distribution).map((item, index) => ({
            id: index,
            percentage: percentage(Number(item)),
            value: distribution[item]
          }))
        };

        return metricsData;
      }

      return initialMetricsData;
    };

    const handleSpreadsheetData = () => {
      const { detailsData } = this.state;

      if (detailsData) {
        const {
          activation_steps_breakdown: breakdown,
          distribution,
          filtered_total,
          results,
          total
        } = detailsData;

        return {
          breakdown,
          criteriaData: Object.keys(distribution).map((item, index) => ({
            id: index + 1,
            percentage: percentage(Number(item)),
            value: Number(item)
          })),
          tableData: {
            filtered_total,
            results,
            total
          }
        };
      }

      return spreadsheetInitialData;
    };

    const { showSettings } = this.state;

    const needsMapping =
      !product.get('account_id_mapping') ||
      !product.get('account_display_name_mapping');

    const displaySettings = showSettings || needsMapping;

    const steps =
      this.state.detailsData && this.state.detailsData.activation_steps;

    return (
      <div>
        <PageHeader
          actions={headerActions}
          scoreId={currentScoreId}
          showNavigation
          title={<PageTitle value={`${name} profile`} />}
        />
        <div className={styles.container}>
          {this.renderHeader()}
          <Filter
            count={count[scope]}
            data={detailsFilter[scope]}
            onClickApply={this.onClickApply}
            onClickClear={this.onClickClear}
            scope={scope}
            score={currentScoreId}
            segment={selectedSegment}
          />
          <Metrics
            data={handleMetricsData()}
            scope={scope}
            style={{ marginTop: '1rem' }}
          />
          <Spreadsheet
            data={handleSpreadsheetData()}
            handleOffset={this.handleOffset}
            handleSort={this.handleSort}
            offset={offset}
            onChangeSpreadsheet={this.handleSpreadsheetChange}
            registerResetFn={this.registerResetFn}
            scope={scope}
            score={currentScoreId}
            search={search}
            steps={steps || 0}
          />
        </div>
      </div>
    );
  }
}

const CloseButton = ({ onClick }) => (
  <div css={{ marginRight: 28 }}>
    <Button onClick={onClick} varienty="outline">
      Close
    </Button>
  </div>
);

export default ActivationDetails;
