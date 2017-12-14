import PropTypes from 'prop-types';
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

const TOP_USERS = 'topUsers';
const AVERAGE_SCORE = 'averageScore';
const ACTIVE_USERS = 'activeUsers';
const QUANTILES = 'quantiles';
const QUANTILE_COUNTS = 'quantileCounts';

import getEvents from 'components/decorators/get_events'

@getEvents({ loader: <h1>Loading</h1> })
class Dashboard extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired,
    events: PropTypes.object.isRequired
  };

  componentWillMount () {
    const { product } = this.props;

    queryMount(TOP_USERS, 'people_search', product);
    queryMount(AVERAGE_SCORE, 'score_over_time', product);
    queryMount(ACTIVE_USERS, 'segment_over_time', product);
    queryMount(QUANTILES, 'score_quantiles', product);
    queryMount(QUANTILE_COUNTS, 'score_counts', product);
  }

  render () {
    const { product, score, events } = this.props;

    return (
      <div>
        <Heading>Score dashboard</Heading>
        <ConfigureScore product={product} score={score} events={events} />
        <div className={classNames(style.engagementOverTime, style.cell)}>
          <Header label="Engagement score over time" styles={style.engagementHeader}>
            <div className={style.selectContainer}>
              <Select value="Last 30 days" options={['Last 30 days', 'Last 60 days', 'Last 90 days']} />
            </div>
          </Header>
          <LineChart />
        </div>
        <div className={style.dashboardContainer}>
          <Summary score={score} />
          <Distribution score={score} />
          <TopUsers score={score} />
        </div>
      </div>
    );
  }
}

export default Dashboard;
