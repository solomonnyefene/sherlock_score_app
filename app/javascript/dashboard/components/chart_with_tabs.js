import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Distribution from './distribution';
import ScoreOverTime from './score_over_time';
import lookup from 'decorators/lookup';
import Tabs from './tabs';
import LoadingChart from './loading_chart';

const LABELS = [
  'Most Engaged',
  'Engaged',
  'Passive',
  'Least Engaged'
];

@lookup({
  id: 'dashboardCharts',
  loader: <LoadingChart labels={LABELS} />,
  path: ({ score }) => `/scores/${score.id}/dashboard/charts`
})
class ChartWithTabs extends Component {
  static propTypes = {
    scoreQuantiles: PropTypes.array.isRequired,
    activeUsersCount: PropTypes.number.isRequired,
    scoreOverTime: PropTypes.array.isRequired,
    activeUsersOverTime: PropTypes.array.isRequired,
    lastExport: PropTypes.string.isRequired
  };

  render () {
    const { score, dashboardCharts } = this.props;
    const { data: { scoreQuantiles, activeUsersCount, scoreOverTime, activeUsersOverTime, lastExport } } = dashboardCharts;

    const activeUsers = scoreOverTime.map(score => ({
      days_ago: score.days_ago,
      active_users: score.total_score / score.avg_score
    })).reverse();

    const tabs = [
      {
        key: 'distribution',
        name: 'Score Distribution',
        render: () => (
          <Distribution score={score} counts={scoreQuantiles} total={activeUsersCount} />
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
