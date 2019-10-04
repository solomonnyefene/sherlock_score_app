import React from 'react';
import QueryString from 'query-string';
import find from 'lodash/find';
import get from 'lodash/get';
import { injectStores } from 'lib/stores';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';

import lookup from 'decorators/simple_lookup';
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
          criteria: 'invited teammate',
          frequencyOccurrence: 'more_than',
          frequencyValue: 1,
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
          criteria: 'connected data',
          frequencyOccurrence: 'at_least',
          frequencyValue: 1,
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
          criteria: 'saved score',
          frequencyOccurrence: 'more_than',
          frequencyValue: 2,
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

const path = ({
  scoresStore: { currentScoreId },
  activationsStore: {
    activations: { detailsFilter }
  }
}) => {
  console.log('path!', toJS(detailsFilter));
  return `/app/scores/${currentScoreId}/activation_detail?${(stringify(
    toJS(detailsFilter)
  ),
  { arrayFormat: 'bracket' })}`;
};

const shouldUpdate = (prevProps, props) => {
  console.log(
    'should',
    prevProps.activationsStore.activations.detailsFilter.filter,
    props.activationsStore.activations.detailsFilter.filter
  );
  return (
    prevProps.currentScore.id !== props.currentScore.id ||
    prevProps.activationsStore.activations.detailsFilter.filter !==
      props.activationsStore.activations.detailsFilter.filter
  );
};
// prevProps.currentScore.id !== props.currentScore.id ||
// JSON.stringify(prevProps.detailsFilter) !== JSON.stringify(props.detailsFilter);

const stores = {
  activationsStore: 'activationsStore',
  scoresStore: 'scoresStore',
  segmentsStore: 'segmentsStore'
};

@withRouter
@injectStores(stores)
@lookup({ path, shouldUpdate })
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
      showSettings
    };
  }

  registerResetFn = fn => {
    this.resetPagination = fn;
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

  onClickApply = filters => {
    this.props.activationsStore.activations.setDetailsFilter(filters);
  };

  render() {
    const {
      product,
      lookup,
      location: { search },
      scoresStore: {
        currentScoreId,
        currentScore: { name }
      }
    } = this.props;

    const { scope } = this.state;

    console.log(toJS(this.props.activationsStore.activations.detailsFilter));

    const headerActions = displaySettings ? (
      <CloseButton onClick={this.closeSettings} />
    ) : (
      this.getHeaderActions()
    );

    const handleMetricsData = () => {
      if (lookup) {
        const { total, distribution, average_activation_rate } = lookup;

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
      if (lookup) {
        const { distribution } = lookup;

        const spreadsheetData = {
          criteriaData: Object.keys(distribution).map((item, index) => ({
            id: index + 1,
            percentage: percentage(Number(item))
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
            scope={scope}
            score={currentScoreId}
            onClickApply={this.onClickApply}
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
