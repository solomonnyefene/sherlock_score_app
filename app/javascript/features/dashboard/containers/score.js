import React from 'react';
import Kpi from 'features/dashboard/components/kpi';

export default class Score extends React.Component {
  render() {
    const { className } = this.props;

    const kpis = [
      {
        title: 'Average score',
        icon: 'percentage',
        tooltip: 'Active users',
        metric: '1.0',
        current: 1,
        previous: 1.5,
        percentage: .5,
        description: 'Average score of 24.5 multiplied by 318 active users equals a total score of 7,791.',
      },
      {
        title: 'Total score',
        icon: 'equals',
        metric: '1.0',
        current: 1,
        previous: 1.5,
        percentage: .5,
        description: 'Average score of 24.5 multiplied by 318 active users equals a total score of 7,791.',
      }
    ];

    return <Kpi kpis={kpis} className={className} />;
  }
}
