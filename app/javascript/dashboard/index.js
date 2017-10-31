import React from 'react';
import Header from './header';
import style from './index.scss';
import classNames from 'classnames';

import Donut from '../components/donut';
import Dash from '../components/dash';
import BarChart from '../components/bar_chart';

const Dashboard = () => (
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

      <h3>People</h3>
      <BarChart data={null} />
    </div>

    <div className={ style.top }>
      <div className={classNames(style.people, style.cell)}>
        <Header label="Top people" />
      </div>
      <div className={classNames(style.accounts, style.cell)}>
        <Header label="Top accounts" />
      </div>
    </div>

    <div className={classNames(style.engagement, style.cell)}>
      <Header label="Engagement score breakdown" />
    </div>
  </div>
)

export default Dashboard;
