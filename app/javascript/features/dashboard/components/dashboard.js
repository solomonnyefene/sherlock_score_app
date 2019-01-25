import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import WeeklyActive from 'features/dashboard/containers/weekly_active';
import Score from 'features/dashboard/containers/score';
import TopUsers from 'features/dashboard/containers/top_users';
import TopAccounts from 'features/dashboard/containers/top_accounts';
import Heading from 'components/layout/heading';
import Banner from 'components/banner';

import styles from 'features/dashboard/components/dashboard.scss';
import theme from 'lib/ui_common/score_theme.scss';

@observer
class Dashboard extends Component {
  static propTypes = {
    name: PropTypes.string.isRequired,
  };

  render () {
    const { name } = this.props;

    return (
      <div>
        <Heading>{name} dashboard</Heading>
        <div className={styles.container}>
          <h4 className={styles.kpiTitle}>Main KPIs</h4>
          <WeeklyActive className={styles.weeklyActive} />
          <Score className={styles.score} />
          <h4 className={styles.accountsTitle}>Accounts and users</h4>
          <TopUsers className={styles.topUsers} />
          <TopAccounts className={styles.topAccounts} />
        </div>
        <Banner
          className={styles.banner}
          title="Send account and user scores to Slack & other tools"
          subtitle="Set up connections to see engagement scores in tools that you're already using"
          onClick={() => {}}
          icon=""
          color={theme.carribbeanGreen}
        />
      </div>
    );
  }
}

export default Dashboard;
