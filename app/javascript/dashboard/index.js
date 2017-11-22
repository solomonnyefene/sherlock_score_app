import React, { Component } from 'react';
import style from './index.scss';
import classNames from 'classnames';

import Heading from 'components/layout/heading';

import Header from './components/header';
import TopUsers from './components/top_users';
import Distribution from './components/distribution';
import Summary from './components/summary';
import ConfigureScore from './components/configure_score';

import Select from 'components/select';
import LineChart from 'components/charts/line';

import queryMount from 'query/mount';
import { MOCK_PRODUCT_ID, MOCK_PRODUCT_CREDENTIALS } from 'config';

const TOP_USERS = 'topUsers';
const AVERAGE_SCORE = 'averageScore';
const ACTIVE_USERS = 'activeUsers';
const QUANTILES = 'quantiles';
const QUANTILE_COUNTS = 'quantileCounts';

const mockProduct = {
  id: MOCK_PRODUCT_ID,
  getQueryAuth () {
    return `Basic ${MOCK_PRODUCT_CREDENTIALS}`;
  },
  get (key) {
    return this[key];
  }
};

class Dashboard extends Component {
  componentWillMount () {
    queryMount(TOP_USERS, 'people_search', mockProduct);
    queryMount(AVERAGE_SCORE, 'score_over_time', mockProduct);
    queryMount(ACTIVE_USERS, 'segment_over_time', mockProduct);
    queryMount(QUANTILES, 'score_quantiles', mockProduct);
    queryMount(QUANTILE_COUNTS, 'score_counts', mockProduct);
  }

  render () {
    return (
      <div>
        <Heading>Score dashboard</Heading>
        <ConfigureScore />
        <div className={classNames(style.engagementOverTime, style.cell)}>
          <Header label="Engagement score over time" styles={style.engagementHeader}>
            <div className={style.selectContainer}>
              <Select value="Last 30 days" options={['Last 30 days', 'Last 60 days', 'Last 90 days']} />
            </div>
          </Header>
          <LineChart />
        </div>
        <div className={style.dashboardContainer}>
          <Summary />
          <Distribution />
          <TopUsers />
        </div>
      </div>
    );
  }
}

export default Dashboard;
