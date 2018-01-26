import PropTypes from 'prop-types';
import React, { Component } from 'react';
import style from './index.scss';
import classNames from 'classnames';
import Distribution from './components/distribution';
import ScoreOverTime from './components/score_over_time';
import Summary from './components/summary';
import ConfigureScore from './components/configure_score';
import TopUsers from './components/top_users';
import TopAccounts from './components/top_accounts';
import Breakdown from './components/breakdown';
import getScore from 'components/decorators/get_score'
import getDashboardData from 'components/decorators/get_dashboard_data';
import Heading from 'components/layout/heading';
import Tabs from './components/tabs';
import LoadingTile from './components/loading_tile';
import LoadingChart from './components/loading_chart';

const LABELS = [
  'Most Engaged',
  'Engaged',
  'Passive',
  'Least Engaged'
];

const DefaultDashboard = () => (
  <div>
    <Heading>Score dashboard</Heading>
    <div className={style.dashboardContainer}>
      <LoadingTile />
      <LoadingChart labels={LABELS} />
    </div>
  </div>
);

@getScore({ loader: <DefaultDashboard /> })
@getDashboardData({ loader: <DefaultDashboard /> })
class Dashboard extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired,
    events: PropTypes.object.isRequired,
    averageScore: PropTypes.number.isRequired,
    activeUserCount: PropTypes.number.isRequired,
    topUsers: PropTypes.array.isRequired,
    breakdown: PropTypes.array.isRequired,
    overTime: PropTypes.array.isRequired
  };

  render () {
    const { product, score, events, averageScore, activeUserCount, topUsers, breakdown, scoreQuantiles, overTime } = this.props;
    const tabs = [
      {
        key: 'distribution',
        name: 'Score Distribution',
        render: () => (
          <Distribution counts={scoreQuantiles} total={activeUserCount} />
        )
      },
      {
        key: 'overtime',
        name: 'Score Over Time',
        render: () => <ScoreOverTime overTime={overTime} />
      }
    ];

    return (
      <div>
        <ConfigureScore product={product} score={score} events={events} />
        <div className={style.dashboardContainer}>
          <Summary average={averageScore} total={activeUserCount} />
          <Tabs tabs={tabs} />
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
