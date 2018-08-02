import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import Summary from 'features/dashboard/containers/summary';
import ChartWithTabs from 'features/dashboard/containers/chart_with_tabs';
// import TopUsers from 'dashboard/components/top_users';
// import TopAccounts from 'dashboard/components/top_accounts';
// import Breakdown from 'dashboard/components/breakdown';
import Heading from 'components/layout/heading';

import style from 'dashboard/index.scss';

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
        <div className={style.dashboardContainer}>
          <Summary />
          <ChartWithTabs />
        </div>
      </div>
    );
  }
}

// <ChartWithTabs
            // activeUsersCount={activeUsers}
            // lastExport={lastExport}
            // quantiles={quantiles}
            // scoreOverTime={scoreOverTime}
            // activeUsersOverTime={activeUsersOverTime}
          // />
          // <div className={style.topContainer}>
           // <TopUsers users={users.results} />
           // <TopAccounts accounts={accounts} />
          // </div>
          //<Breakdown events={score.breakdown} />

export default Dashboard;
