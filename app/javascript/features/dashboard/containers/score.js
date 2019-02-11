import React from 'react';
import numeral from 'numeral';

import Kpi from 'features/dashboard/components/kpi';
import { scoreStr } from 'util/format';

export default class Score extends React.Component {
  render() {
    const { className, data = {}, graph } = this.props;
    const averageScore = data.average_score;
    const totalScore = data.total_score;

    const truncatedScore = numeral(totalScore * 100).format('0a');
    const description = `Average score of ${scoreStr(averageScore)} multiplied by ${data.active_users} equals a total score of ${truncatedScore}.`;

    const kpis = [
      {
        title: 'Total score',
        icon: 'equals',
        metric: totalScore ? truncatedScore : '-',
        current: data.total_score,
        previous: data.total_score_previous,
        description: averageScore ? description : '',
        graph,
        dataKey: 'Total score',
      },
      {
        title: 'Average score',
        icon: 'percentage',
        tooltip: 'Active users',
        metric: averageScore ? scoreStr(averageScore) : '-',
        current: data.average_score,
        previous: data.average_score_previous,
        percentage: data.average_score,
        description: averageScore ? description : '',
        graph,
        dataKey: 'Average score',
      },
    ];

    return <Kpi kpis={kpis} className={className} />;
  }
}
