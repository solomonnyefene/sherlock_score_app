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

// @TODO: Remove Mock Data
const metricsMockData = {
  totalAccounts: 387,
  averageActivation: '35.3%',
  barData: [
    { id: 1, percentage: 0, value: 175 },
    { id: 2, percentage: 25, value: 90 },
    { id: 3, percentage: 50, value: 90 },
    { id: 4, percentage: 75, value: 45 },
    { id: 5, percentage: 100, value: 20 }
  ]
};

const spreadSheetMockData = {
  criteriaData: [
    { id: 1, percentage: 0 },
    { id: 2, percentage: 20 },
    { id: 3, percentage: 40 },
    { id: 4, percentage: 60 },
    { id: 5, percentage: 80 },
    { id: 6, percentage: 100 }
  ],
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

const GROUP = 'group';
const USERS = 'users';

const path = ({ scoresStore: { currentScoreId } }) =>
  `/app/scores/${currentScoreId}/accounts-segments`;

const shouldUpdate = (prevProps, props) =>
  prevProps.currentScore.id !== props.currentScore.id;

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
      scope: GROUP,
      menuOpen: true,
      showCreateSegment: false,
      showFilters: false,
      showSettings
    };

    if (
      !this.props.location.search ||
      !QueryString.parse(this.props.location.search).segment
    ) {
      this.props.history.push({
        pathname: `/scores/${this.props.scoresStore.currentScoreId}/activation`,
        search: `?segment=active`
      });
    }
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

  get selectedSegmentId() {
    if (!this.props.location.search) {
      return -1;
    }

    const query = QueryString.parse(this.props.location.search);

    if (!query || !query.segment) {
      return -1;
    }

    switch (query.segment) {
      case 'all':
        return null;
      case 'active':
        return -1;
    }

    return parseInt(query.segment);
  }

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
                  value: GROUP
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
      lookup: { segments } = {},
      location: { search },
      scoresStore: {
        currentScoreId,
        currentScore: { name }
      }
    } = this.props;

    const headerActions = displaySettings ? (
      <CloseButton onClick={this.closeSettings} />
    ) : (
      this.getHeaderActions()
    );

    const { menuOpen, showSettings } = this.state;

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
          <Filter />
          <Metrics style={{ marginTop: '1em' }} data={metricsMockData} />
          <Spreadsheet
            data={spreadSheetMockData}
            search={search}
            registerResetFn={this.registerResetFn}
            selectedSegment={this.selectedSegmentId}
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
