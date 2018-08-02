import React, { Component } from 'react';
import PropTypes from 'prop-types';
import Tabs from 'components/tabs';

class ChartWithTabs extends Component {
  static propTypes = {

  };

  render () {
    const tabs = [
      {
        key: 'distribution',
        name: 'Score distribution',
        render: () => <div />
      },
      {
        key: 'overtime',
        name: 'Over time',
        render: () => <div />
      },
    ];

    return <Tabs tabs={tabs} />;
  }
}

export default ChartWithTabs;

// import Distribution from './distribution';
// import ScoreOverTime from './score_over_time';
// import LoadingChart from './loading_chart';

// class ChartWithTabs extends Component {
//   static propTypes = {
//     quantiles: PropTypes.array.isRequired,
//     activeUsersCount: PropTypes.number.isRequired,
//     scoreOverTime: PropTypes.array.isRequired,
//     lastExport: PropTypes.string.isRequired
//   };

//   render () {
//     const { quantiles, activeUsersCount, scoreOverTime, lastExport } = this.props;

//     const activeUsers = scoreOverTime.map(score => ({
//       daysAgo: score.daysAgo,
//       activeUsers: score.totalScore / score.avgScore
//     })).reverse();

//     const tabs = [
//       {
//         key: 'distribution',
//         name: 'Score Distribution',
//         render: () => (
//           <Distribution quantiles={quantiles} total={activeUsersCount} />
//         )
//       },
//       {
//         key: 'overtime',
//         name: 'Over Time',
//         render: () => <ScoreOverTime activeUsers={activeUsers} overTime={scoreOverTime} lastExport={lastExport} />
//       }
//     ];

//     return <Tabs tabs={tabs} />;
//   }
// }

// export default ChartWithTabs;
