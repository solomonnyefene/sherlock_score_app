import React from 'react';
import Kpi from 'features/dashboard/components/kpi';

/*
 * TODO
 * 1. Inject scoring period
 * 2. Format wording for period
 * 3. Pluralize event[s]
 * 4. Dummy graph
 * 5. API route
 * 6. Lookup
 * 7. Connect
 */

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
        description: '318 users have done at least 1 scored event in the last 30 days'
      },
      {
        title: 'Weekly active accounts',
        icon: 'building',
        metric: '1.0',
        current: 1,
        previous: 1.5,
        percentage: .5,
        description: '100 accounts have done at least 1 scored event in the last 30 days'
      },
    ];

    return <Kpi className={className} kpis={kpis} />;
  }
}
