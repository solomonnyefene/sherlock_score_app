import React from 'react';
import style from './index.scss';
import classNames from 'classnames';

import Heading from 'components/layout/heading';

import Header from './components/header';
import TopUsers from './components/top_users';
import Distribution from './components/distribution';
import Summary from './components/summary';
import ConfigureScore from './components/configure_score';

const Dashboard = () => (
  <div>
    <Heading>Score dashboard</Heading>
    <ConfigureScore />

    <div className={ style.dashboardContainer }>
      <Summary />
      <Distribution />
      <TopUsers />
    </div>
  </div>
)

export default Dashboard;
