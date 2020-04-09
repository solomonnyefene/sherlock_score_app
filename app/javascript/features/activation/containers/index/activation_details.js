import React from 'react';
import get from 'lodash/get';
import { injectStores } from 'lib/stores';
import { observer } from 'mobx-react';
import API from '../../../../api';

import Button from 'components/button_with_icon';
import Filter from '../breakdown/breakdown_filters';
import GlobalSearch from 'features/global_search/containers/index';
import GroupButton from 'components/group_button';
import Metrics from '../metrics/metrics';
import Loading from 'components/loading';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import Spreadsheet from '../spreadsheet/spreadsheet';
import Subheading from 'components/subheading';
import styles from './activation_details.module.scss';
import { ConfigureProfileButton } from 'components/configure_profile_button';
import { percentage } from 'util/format';
import { track } from 'util/track';

const spreadsheetInitialData = {
  criteriaData: [{ id: 0, percentage: 0 }],
};

const initialMetricsData = {
  totalAccounts: null,
  averageActivation: null,
  barData: [],
};

const ACCOUNT = 'account';
const USERS = 'user';
const SPREADSHEET = 'spreadsheet';

const stores = {
  activationsStore: 'activationsStore',
  scoresStore: 'scoresStore',
  segmentsStore: 'segmentsStore',
};

@injectStores(stores)
@observer
class ActivationDetails extends React.Component {
  constructor(props) {
    super(props);

    const showSettings = get(props, 'location.state.configureAccounts', false);

    this.state = {
      loading: false,
      spreadsheetLoading: false,
      scope: ACCOUNT,
      menuOpen: true,
      showCreateSegment: false,
      showFilters: false,
      showSettings,
      detailsData: null,
      selectedSegment: null,
      offset: 0,
      facets: null,
      sort: {
        id: 'activation_rate',
        desc: true,
        by: 'activation_rate',
        order: 'desc',
      },
    };
  }

  componentDidMount() {
    const { scope } = this.state;
    const {
      detailsFilter,
      initialDetailsFilterSegment,
    } = this.props.activationsStore.activations;

    this.setState({ selectedSegment: initialDetailsFilterSegment }, () =>
      this.fetchData(detailsFilter[scope])
    );
    track('Activation details tab viewed');
  }

  fetchData = async (filter, type) => {
    const { detailsFilterSegment } = this.props.activationsStore.activations;
    const { scope, offset, sort, facets } = this.state;
    const {
      scoresStore: { currentScoreId },
    } = this.props;

    if (type === SPREADSHEET) {
      this.setState({ spreadsheetLoading: true });
    } else {
      this.setState({ loading: true });
    }

    const url = `/app/scores/${currentScoreId}/activation_detail`;

    let body = {
      limit: 20,
      offset,
      scope,
    };
    if (filter) {
      const reqFilter = {
        steps: filter.steps,
      };

      const operands = filter.filter && filter.filter.operands;
      if (operands && operands.length) {
        reqFilter.filter = filter.filter;
      }

      body = {
        ...body,
        ...reqFilter,
      };
    }

    if (sort) {
      const { by, order } = sort;

      body = {
        ...body,
        by,
        order,
      };
    }

    if (facets) {
      const _facets = { activation_rate: facets };

      body = {
        ...body,
        facets: _facets,
      };
    }

    const data = await API.post(url, body);

    await this.setState({
      detailsData: data,
      loading: false,
      spreadsheetLoading: false,
      selectedSegment: detailsFilterSegment[scope],
    });
  };

  registerResetFn = (fn) => {
    this.resetPagination = fn;
  };

  handleScopeChange = async (scope) => {
    const {
      detailsFilter,
      initialDetailsFilterSegment,
      resetDetailsSegment,
    } = this.props.activationsStore.activations;

    resetDetailsSegment(scope);
    this.setState(
      {
        scope,
        selectedSegment: initialDetailsFilterSegment,
      },
      () => this.fetchData(detailsFilter[scope])
    );
  };

  onClickApply = (filters, segment, count) => {
    const {
      setDetailsFilter,
      setDetailsFilterSegment,
      setCount,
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

  handleSpreadsheetChange = (facets) => {
    const { scope } = this.state;
    const { detailsFilter } = this.props.activationsStore.activations;

    this.setState({ facets }, () =>
      this.fetchData(detailsFilter[scope], SPREADSHEET)
    );
  };

  handleSort = (sort) => {
    const { scope } = this.state;
    const { detailsFilter } = this.props.activationsStore.activations;

    this.setState({ sort }, () =>
      this.fetchData(detailsFilter[scope], SPREADSHEET)
    );
  };

  handleOffset = (offset) => {
    this.setState({ offset }, () => this.fetchData(_, SPREADSHEET));
  };

  getHeaderActions = () => {
    const { product } = this.props;

    return [<GlobalSearch product={product} />, <ConfigureProfileButton />];
  };

  renderHeader = () => {
    const { scope } = this.state;

    return (
      <div
        css={{
          alignItems: 'center',
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 30,
        }}
      >
        <Subheading>Activation details</Subheading>
        <GroupButton
          onClick={this.handleScopeChange}
          value={scope}
          buttons={[
            { title: 'Accounts', value: ACCOUNT },
            { title: 'Users', value: USERS },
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
        currentScore: { name },
      },
      activationsStore: {
        activations: { detailsFilter, count },
      },
    } = this.props;

    const {
      scope,
      selectedSegment,
      offset,
      sort,
      loading,
      spreadsheetLoading,
    } = this.state;

    const headerActions = displaySettings
      ? [<CloseButton onClick={this.closeSettings} />]
      : this.getHeaderActions();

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
            value: distribution[item],
          })),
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
          total,
        } = detailsData;

        return {
          breakdown,
          criteriaData: Object.keys(distribution).map((item, index) => ({
            id: index + 1,
            percentage: percentage(Number(item)),
            value: Number(item),
          })),
          tableData: {
            filtered_total,
            results,
            total,
          },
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
      <>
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
          {loading ? (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                width: '100%',
                marginTop: '30px',
              }}
            >
              <Loading small />
            </div>
          ) : (
            <>
              <Metrics
                data={handleMetricsData()}
                scope={scope}
                style={{ marginTop: '1rem' }}
              />
              <Spreadsheet
                data={handleSpreadsheetData()}
                handleOffset={this.handleOffset}
                handleSort={this.handleSort}
                sort={sort}
                offset={offset}
                onChangeSpreadsheet={this.handleSpreadsheetChange}
                registerResetFn={this.registerResetFn}
                scope={scope}
                score={currentScoreId}
                search={search}
                steps={steps || 0}
                loading={spreadsheetLoading}
              />
            </>
          )}
        </div>
      </>
    );
  }
}

const CloseButton = ({ onClick }) => (
  <div css={{ marginRight: 28 }}>
    <Button onClick={onClick} variant="outline">
      Close
    </Button>
  </div>
);

export default ActivationDetails;
