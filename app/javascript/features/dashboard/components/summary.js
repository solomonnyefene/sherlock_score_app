import React, { Component } from 'react';
import PropTypes from 'prop-types';
import Stat from 'features/dashboard/components/summary/stat';
import { round, numeric } from 'util/format';

import styles from 'features/dashboard/components/summary.module.scss';

const HUMANIZE = {
  1: 'Daily',
  7: 'Weekly',
  30: 'Monthly'
};

class Summary extends Component {
  static propTypes = {
    lookback: PropTypes.number.isRequired,
    totalScore: PropTypes.number,
    totalScoreOverTime: PropTypes.array.isRequired,
    averageScore: PropTypes.number,
    totalActiveUsers: PropTypes.number
  };

  static defaultProps = {
    totalScore: 0,
    averageScore: 0,
    totalActiveUsers: 0
  };

  render() {
    const {
      lookback,
      totalScore,
      totalScoreOverTime,
      averageScore,
      totalActiveUsers
    } = this.props;
    const overtime = totalScoreOverTime.slice(0, lookback - 1);
    const trend = overtime.map(datum => datum.total_score).reverse();
    const stats = [
      {
        title: `${HUMANIZE[lookback]} total score`,
        value: numeric(round(totalScore * 100, 0)),
        trend
      },
      {
        title: `${HUMANIZE[lookback]} average score`,
        value: round(averageScore * 100, 1)
      },
      {
        title: `${HUMANIZE[lookback]} active users`,
        value: numeric(totalActiveUsers)
      }
    ];

    return (
      <div className={styles.container}>
        {stats.map((stat, index) => (
          <div key={stat.title}>
            {!!index && <div className={styles.divider} />}
            <Stat {...stat} />
          </div>
        ))}
      </div>
    );
  }
}

export default Summary;
