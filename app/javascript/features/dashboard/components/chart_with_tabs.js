import React, { Component } from 'react';
import PropTypes from 'prop-types';
import Tabs from 'components/tabs';
import Distribution from 'features/dashboard/containers/chart_with_tabs/distribution';
import Overtime from 'features/dashboard/components/chart_with_tabs/overtime';

import styles from 'features/dashboard/components/chart_with_tabs.scss';

class ChartWithTabs extends Component {
  static propTypes = {
    quantiles: PropTypes.array.isRequired,
    activeUsersCount: PropTypes.number,
    scoreOverTime: PropTypes.array.isRequired,
    lastExportedAt: PropTypes.string,
    activeUsersOverTime: PropTypes.array.isRequired,
  };

  static defaultProps = {
    activeUsersCount: 1,
  };

  render () {
    const {
      quantiles, activeUsersCount, scoreOverTime, lastExportedAt,
      activeUsersOverTime,
    } = this.props;
    const tabs = [
      {
        key: 'distribution',
        name: 'Score distribution',
        render: () => (
          <Distribution
            quantiles={quantiles}
            total={activeUsersCount}
          />
        )
      },
      {
        key: 'overtime',
        name: 'Over time',
        render: () => (
          <Overtime
            scoreOverTime={scoreOverTime}
            lastExportedAt={lastExportedAt}
            activeUsersOverTime={activeUsersOverTime}
          />
        )
      },
    ];

    return (
      <div className={styles.container}>
        <Tabs tabs={tabs} />
      </div>
    );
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
