import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Distribution from './distribution';
import ScoreOverTime from './score_over_time';
import Tabs from './tabs';
import LoadingChart from './loading_chart';

class ChartWithTabs extends Component {
  static propTypes = {
    quantiles: PropTypes.array.isRequired,
    activeUsersCount: PropTypes.number.isRequired,
    scoreOverTime: PropTypes.array.isRequired,
    lastExport: PropTypes.string.isRequired
  };

  render () {
    const { quantiles, activeUsersCount = 1, scoreOverTime, lastExport } = this.props;

    const activeUsers = scoreOverTime.map(score => ({
      daysAgo: score.daysAgo,
      activeUsers: score.totalScore / score.avgScore
    })).reverse();

    const tabs = [
      {
        key: 'distribution',
        name: 'Score Distribution',
        render: () => (
          <Distribution quantiles={quantiles} total={activeUsersCount} />
        )
      },
      {
        key: 'overtime',
        name: 'Over Time',
        render: () => <ScoreOverTime activeUsers={activeUsers} overTime={scoreOverTime} lastExport={lastExport} />
      }
    ];

    return <Tabs tabs={tabs} />;
  }
}

export default ChartWithTabs;
