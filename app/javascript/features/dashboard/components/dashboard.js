import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import moment from 'moment';
import { withRouter } from 'react-router-dom';

import ActiveUsers from 'features/dashboard/containers/active_users';
import Score from 'features/dashboard/containers/score';
import TopUsers from 'features/dashboard/containers/top_users';
import TopAccounts from 'features/dashboard/containers/top_accounts';
import RedHotUsers from 'features/dashboard/containers/red_hot_users';
import RedHotAccounts from 'features/dashboard/containers/red_hot_accounts';
import ConfigureAccounts from 'features/dashboard/containers/configure_accounts';
import GlobalSearch from 'features/global_search/containers/index';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Banner from 'components/banner';
import Button from 'components/button_with_icon';
import { score } from 'util/format';

import styles from 'features/dashboard/components/dashboard.module.scss';
import theme from 'lib/ui_common/score_theme.module.scss';

@withRouter
@observer
class Dashboard extends Component {
  static propTypes = {
    name: PropTypes.string.isRequired,
  };

  getHeaderActions = () => {
    const {
      product,
    } = this.props;

    return [
      <GlobalSearch key="dashboard-global-search" product={product} />,
      (
        <Button
          varienty="outline"
          key="dashboard-edit-score"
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
      scoreId,
      history,
    } = this.props;

    return history.push(`/scores/${scoreId}/edit`);
  };

  render () {
    const {
      name,
      data,
      scoreId,
      hasAccountMapping,
    } = this.props;
    
    let graph;
    if (data && data.over_time) {
      const overTime = [...data.over_time].reverse();

      graph = overTime.map(dataPoint => ({
        'Average score': score(dataPoint.avg_score),
        'Total score': dataPoint.total_score,
        'Active users': dataPoint.active_users,
        'Active accounts': dataPoint.active_groups,
        'Date': moment().subtract(dataPoint.days_ago, 'days').format('ll')
      }));
    }

    const integratedConnections = Boolean(data && data.integrated_connections);

    return (
      <div>
        <PageHeader
          box
          showNavigation
          scoreId={scoreId}
          title={<PageTitle value={`${name} profile`} />}
          actions={this.getHeaderActions()}
        />
        <div className={styles.container}>
          <h4 className={styles.kpiTitle}>Main KPIs</h4>
          <ActiveUsers
            className={styles.activeUsers}
            data={data}
            graph={graph}
          />
          <Score
            className={styles.score}
            data={data}
            graph={graph}
          />
          <h4 className={styles.accountsTitle}>Accounts and users</h4>
          <TopUsers className={styles.topUsers} data={data} />
          {
            hasAccountMapping &&
            <TopAccounts className={styles.topAccounts} data={data} />
          }
          <RedHotUsers className={styles.redHotUsers} data={data} />
          {
            hasAccountMapping
            ? <RedHotAccounts 
                className={styles.redHotAccounts}
                data={data}
              />
            : <ConfigureAccounts
                className={styles.configureAccounts}
                data={data}
              />
          }
        </div>
        <div className={styles.banner}>
          {
            !integratedConnections
            && <Banner
              title="Send account and user scores to Slack & other tools"
              subtitle="Set up connections to see engagement scores in tools that you're already using"
              onClick={() => this.props.history.push(`/scores/${this.props.scoreId}/destinations`)}
              icon="code-branch"
              color={theme.carribbeanGreen}
            />
          }
        </div>
      </div>
    );
  }
}

export default Dashboard;
