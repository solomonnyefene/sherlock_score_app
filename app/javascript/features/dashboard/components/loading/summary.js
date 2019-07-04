import React, { Component } from 'react';
import PropTypes from 'prop-types';
import Stat from 'features/dashboard/components/summary/stat';
import { round, numeric } from 'util/format';

import styles from 'features/dashboard/components/summary.module.scss';

const HUMANIZE = {
  1: 'Daily',
  7: 'Weekly',
  30: 'Monthly',
};

class LoadingSummary extends Component {
  static propTypes = {
    lookback: PropTypes.number.isRequired,
  };

  render () {
    const { lookback } = this.props;
    const trend = [0, 0];
    const stats = [
      {
        title: `${HUMANIZE[lookback]} total score`,
        value: '-',
        trend,
      },
      {
        title: `${HUMANIZE[lookback]} average score`,
        value: '-',
      },
      {
        title: `${HUMANIZE[lookback]} active users`,
        value: '-',
      },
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

export default LoadingSummary;
