import React from 'react';
import style from './index.scss';
import classNames from 'classnames';

import Header from './header';
import TopUsers from './top_users';

import Donut from 'components/donut';
import Dash from 'components/dash';
import BarChart from 'components/bar_chart';
import Button from 'components/button';
import Heading from 'components/layout/heading';

const Dashboard = () => (
  <div>
    <Heading>Score dashboard</Heading>
    <div className={classNames(style.psa, style.cell)}>
      <h1>Configure your score</h1>
      <p>You're almost there. Just tell us what your key events are and we'll score your users.</p>
      <Button href="/score">Configure score</Button>
    </div>

    <div className={ style.dashboardContainer }>
      <div className={classNames(style.summary, style.cell)}>
        <Header label="Summary" />

        <h3>Avg Engagement Score</h3>
        <Donut percent={80} />

        <div className={ style.divider }></div>

        <h3>Active Users</h3>
        <Dash />
      </div>
      <div className={classNames(style.distribution, style.cell)}>
        <Header label="Score distribution" />

        <h3>Active users</h3>
        <BarChart data={null} />
      </div>

      <div className={classNames(style.topUsers, style.cell)}>
        <Header label="Top users" />
        <TopUsers />
      </div>
    </div>
  </div>
)

export default Dashboard;
