import React from 'react';
import { injectStores } from 'lib/stores';
import { withRouter } from 'react-router-dom';

import GlobalSearch from 'features/global_search/containers/index';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button_with_icon';
import GroupButton from 'components/group_button';
import Select from 'components/select';
import TabbedMetric from 'components/tabbed_metric';
import Index from 'features/activity/components/index/index';
import styles from './index.scss';

const EVENTS_SCOPE_OPTIONS = [
  { name: 'All events', key: 'all' },
  { name: 'Scored events', key: 'scored' },
  { name: 'Non-scored events', key: 'nonscored' },
];

const GROUP = "group";
const USERS = "users";

const stores = {
  scoresStore: 'scoresStore',
};

@withRouter
@injectStores(stores)
export default class ActivityIndexContainer extends React.Component {
  state = {
    eventsScope: 'scored',
    scope: GROUP,
    lookback: 7
  };

  getHeaderActions = () => {
    const {
      product,
    } = this.props;

    return [
      <GlobalSearch key="activity-global-search" product={product} />,
      (
        <Button
          varienty="outline"
          key="activity-edit-score"
          onClick={this.handleEditClick}
          className={styles.configureProfile}
        >
          Configure profile
        </Button>
      ),
    ];
  };

  handleEditClick = () => {
    const {
      history,
      scoresStore: {
        currentScoreId,
      },
    } = this.props;

    return history.push(`/scores/${currentScoreId}/edit`);
  };

  renderHeader = () => {
    const {
      scope,
    } = this.state;

    return (
      <div className={styles.header}>
        <div className={styles.left}>
          Activity
        </div>
        <div className={styles.right}>
          <div>
            <GroupButton
              onClick={scope => this.setState({ scope })}
              value={scope}
              buttons={[
                {
                  title: "Account",
                  value: GROUP
                },
                {
                  title: "Users",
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
      scope,
      eventsScope,
      lookback,
    } = this.state;

    const {
      scoresStore: {
        currentScoreId,
        currentScore: {
          name,
        },
      },
    } = this.props;

    return (
      <div>
        <PageHeader
          box
          showNavigation
          scoreId={currentScoreId}
          title={<PageTitle value={`${name} profile`} />}
          actions={this.getHeaderActions()}
        />
        <div className={styles.container}>
          { this.renderHeader() }
          <TabbedMetric tabs={[ { key: 1, name: 'teste', render: () => <span>Teste 1</span> }, { key: 2, name: 'teste 2', render: () => <span>Teste 2</span> } ]}/>
          <div className={styles.tableContainer}>
            <h1 className={styles.selectContainer}>
              <Select
                value={eventsScope}
                options={EVENTS_SCOPE_OPTIONS}
                valueClass={styles.selectorValue}
                onChange={eventsScope => this.setState({ eventsScope })}
              />
            </h1>
            <Index
              eventsScope={eventsScope}
              lookback={lookback}
              scope={scope}
            />
          </div>
        </div>
      </div>
    );
  }
}
