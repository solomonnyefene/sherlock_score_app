import React from 'react';
import Kpi from 'features/dashboard/components/kpi';

export default class WeeklyActive extends React.Component {
  render() {
    const { className } = this.props;

    const kpis = [
      {
        title: 'Weekly active users',
        icon: 'user',
        tooltip: 'Active users',
        metric: '1.0',
        current: 1,
        previous: 1.5,
        percentage: .5,
      },
      {
        title: 'Weekly active accounts',
        icon: 'building',
        metric: '1.0',
        current: 1,
        previous: 1.5,
        percentage: .5,
      },
    ];

    return <Kpi className={className} kpis={kpis} />;
  }
}
