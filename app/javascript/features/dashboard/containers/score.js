import React from 'react';
import numeral from 'numeral';

import Kpi from 'features/dashboard/components/kpi';
import { scoreStr } from 'util/format';

export default class Score extends React.Component {
  render() {
    const { className, data = {}, graph } = this.props;
    const averageScore = data.average_score;
    const totalScore = data.total_score;

    const kpis = [
      {
        title: 'Total product score',
        icon: 'equals',
        metric: totalScore ? numeral(totalScore).format('0.0a') : '-',
        current: data.total_score,
        previous: data.total_score_previous,
        graph,
        dataKey: 'Total score',
        description: 'Total raw engagement score for you active user base',
        formatter: val => val < 1000 ? val : numeral(val).format('0.00a'),
      },
      {
        title: 'Average score',
        icon: 'percentage',
        tooltip: 'Active users',
        metric: averageScore ? scoreStr(averageScore) : '-',
        current: data.average_score,
        previous: data.average_score_previous,
        percentage: data.average_score,
        graph,
        dataKey: 'Average score',
        description: 'Average engagement score for your active users',
        range: [0, 100]
      },
    ];

    return <Kpi kpis={kpis} className={className} />;
  }
}
