import React from 'react';
import Kpi from 'features/dashboard/components/kpi';
import { scoreStr } from 'util/format';

export default class Score extends React.Component {
  render() {
    const { className, data = {}, graph } = this.props;
    const averageScore = data.average_score;
    const totalScore = data.total_score;

    const description = '';
  
    const kpis = [
      {
        title: 'Average score',
        icon: 'percentage',
        tooltip: 'Active users',
        metric: averageScore ? scoreStr(averageScore) : '-',
        current: data.average_score,
        previous: data.average_score,
        percentage: data.average_score,
        description: 'Average score of 24.5 multiplied by 318 active users equals a total score of 7,791.',
        graph,
        dataKey: 'Average score',
      },
      {
        title: 'Total score',
        icon: 'equals',
        metric: totalScore ? scoreStr(totalScore) : '-',
        current: data.total_score,
        previous: data.total_score,
        description: 'Average score of 24.5 multiplied by 318 active users equals a total score of 7,791.',
        graph,
        dataKey: 'Total score',
      }
    ];

    return <Kpi kpis={kpis} className={className} />;
  }
}
