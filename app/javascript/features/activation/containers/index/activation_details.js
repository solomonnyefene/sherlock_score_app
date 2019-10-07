import React from 'react';
import get from 'lodash/get';
import { injectStores } from 'lib/stores';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import qs from 'qs';

import PageHeader from 'components/page_header';
import GlobalSearch from 'features/global_search/containers/index';
import Button from 'components/button_with_icon';
import PageTitle from 'components/page_title';
import Filter from '../breakdown/breakdown_filters';
import GroupButton from 'components/group_button';
import Metrics from '../metrics/metrics';
import Spreadsheet from '../spreadsheet/spreadsheet';
import styles from './activation_details.module.scss';
import { withGatekeeper } from 'components/with_gatekeeper';
import { UserContext } from '../../../../index';
import { percentage } from 'util/format';
import { stringify } from 'query-string';
import { toJS } from 'mobx';
// @TODO: Remove Mock Data
const spreadsheetInitialData = {
  criteriaData: [{ id: 0, percentage: 0 }],
  criteriaList: [
    {
      percentage: '25%',
      info: {
        type: 'activation_criteria',
        filter: {
          event: 'invited teammate',
          frequency_occurrence: 'more_than',
          frequency_value: 1,
          period: {
            isEver: true,
            definition: {
              unit: '',
              units: '',
              label: 'ever',
              suffix: ''
            }
          }
        }
      }
    },
    {
      percentage: '55%',
      info: {
        type: 'activation_criteria',
        filter: {
          event: 'connected data',
          frequency_occurrence: 'at_least',
          frequency_value: 1,
          period: {
            isEver: true,
            definition: {
              unit: '',
              units: '',
              label: 'ever',
              suffix: ''
            }
          }
        }
      }
    },
    {
      percentage: '50%',
      info: {
        type: 'activation_criteria',
        filter: {
          event: 'saved score',
          frequency_occurrence: 'more_than',
          frequency_value: 2,
          period: {
            isEver: true,
            definition: {
              unit: '',
              units: '',
              label: 'ever',
              suffix: ''
            }
          }
        }
      }
    }
  ]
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

@withRouter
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
      detailsData: null
    };
  }

  componentDidMount() {
    this.fetchData();
  }

  fetchData = async filter => {
    const {
      scoresStore: { currentScoreId }
    } = this.props;

    this.setState({ loading: true });

    let URL = `/app/scores/${currentScoreId}/activation_detail`;

    if (filter) {
      URL = `${URL}?${qs.stringify(filter, {
        encode: false,
        arrayFormat: 'brackets'
      })}`;
    }

    const response = await fetch(URL);

    const data = await response.json();
    this.setState({ detailsData: data });
    this.setState({ loading: false });
  };

  registerResetFn = fn => {
    this.resetPagination = fn;
  };

  onClickApply = (filters, segment) => {
    const { setDetailsFilter, setDetailsFilterSegment} = this.props.activationsStore.activations

    setDetailsFilter(filters)
    setDetailsFilterSegment(segment)
    this.fetchData(filters);
  };

  onClickClear = () => {
    this.props.activationsStore.activations.resetDetailsFilter()
    this.fetchData()
  };

  getHeaderActions = () => {
    const { product } = this.props;

    return (
      <>
        <GlobalSearch product={product} />
        <Button
          className={styles.configureProfile}
          onClick={this.handleEditClick}
          varienty="outline"
        >
          Configure profile
        </Button>
      </>
    );
  };

  renderHeader = () => {
    const { scope } = this.state;

    return (
      <div className={styles.header}>
        <div className={styles.left}>Activation Details</div>
        <div className={styles.right}>
          <div>
            <GroupButton
              onClick={scope => this.setState({ scope })}
              value={scope}
              buttons={[
                {
                  title: 'Account',
                  value: ACCOUNT
                },
                {
                  title: 'Users',
                  value: USERS
                }
              ]}
            />
          </div>
        </div>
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
        activations: { detailsFilter, detailsFilterSegment }
      }
    } = this.props;

    const { scope } = this.state;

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
        const { distribution } = detailsData;

        const spreadsheetData = {
          criteriaData: Object.keys(distribution).map((item, index) => ({
            id: index + 1,
            percentage: percentage(Number(item)),
            value: Number(item)
          })),
          // @TODO: Remove mockData
          criteriaList: spreadsheetInitialData.criteriaList
        };

        return spreadsheetData;
      }

      return spreadsheetInitialData;
    };

    const { showSettings } = this.state;

    const needsMapping =
      !product.get('account_id_mapping') ||
      !product.get('account_display_name_mapping');

    const displaySettings = showSettings || needsMapping;

    const PageContent = () => (
      <div>
        <ActivationHeading
          currentScoreId={currentScoreId}
          headerActions={headerActions}
          name={name}
        />
        <div className={styles.container}>
          {this.renderHeader()}
          <Filter
            data={detailsFilter}
            segment={detailsFilterSegment}
            scope={scope}
            score={currentScoreId}
            onClickApply={this.onClickApply}
            onClickClear={this.onClickClear}
          />
          <Metrics style={{ marginTop: '1em' }} data={handleMetricsData()} />
          <Spreadsheet
            data={handleSpreadsheetData()}
            search={search}
            registerResetFn={this.registerResetFn}
          />
        </div>
      </div>
    );

    const Content = ({ user: { id }, ...rest }) =>
      withGatekeeper(PageContent, {
        actorId: `User:${id}`,
        featureName: 'activationDetails'
      })(rest);

    return (
      <UserContext.Consumer>
        {user => <Content user={user} />}
      </UserContext.Consumer>
    );
  }
}

const ActivationHeading = ({ currentScoreId, headerActions, name }) => (
  <PageHeader
    actions={headerActions}
    box
    scoreId={currentScoreId}
    showNavigation
    title={<PageTitle value={`${name} profile`} />}
  />
);

const CloseButton = ({ onClick }) => (
  <div css={{ marginRight: 28 }}>
    <Button onClick={onClick} varienty="outline">
      Close
    </Button>
  </div>
);

export default ActivationDetails;
