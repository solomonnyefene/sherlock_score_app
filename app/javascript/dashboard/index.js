import PropTypes from 'prop-types';
import React, { Component } from 'react';
import style from './index.scss';
import classNames from 'classnames';
import Distribution from './components/distribution';
import Summary from './components/summary';
import ConfigureScore from './components/configure_score';
import TopUsers from './components/top_users';
import TopAccounts from './components/top_accounts';
import Breakdown from './components/breakdown';
import queryMount from 'query/mount';
import getScore from 'components/decorators/get_score'
import getDashboardData from 'components/decorators/get_dashboard_data';

const QUANTILES = 'quantiles';
const QUANTILE_COUNTS = 'quantileCounts';

@getScore({ loader: <h1>Loading...</h1> })
@getDashboardData({ loader: <h1>Loading...</h1> })
class Dashboard extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired,
    events: PropTypes.object.isRequired,
    averageScore: PropTypes.number.isRequired,
    activeUserCount: PropTypes.number.isRequired,
    topUsers: PropTypes.array.isRequired,
    breakdown: PropTypes.array.isRequired
  };

  componentWillMount () {
    const { product } = this.props;

    queryMount(QUANTILES, 'score_quantiles', product);
    queryMount(QUANTILE_COUNTS, 'score_counts', product);
  }

  render () {
    const { product, score, events, averageScore, activeUserCount, topUsers, breakdown } = this.props;

    return (
      <div>
        <ConfigureScore product={product} score={score} events={events} />
        <div className={style.dashboardContainer}>
          <Summary average={averageScore} total={activeUserCount} />
          <Distribution score={score} />
          <div className={classNames(style.topContainer)}>
            <TopUsers topUsers={topUsers} />
            <TopAccounts />
          </div>
          <Breakdown breakdown={breakdown} />
        </div>
      </div>
    );
  }
}

export default Dashboard;
