import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import last from 'lodash/last';
import { numeric, percentage, round } from 'util/format';
import MetricsCard from 'components/metrics_card';
import lookup from 'decorators/simple_lookup';
import theme from 'lib/ui_common/score_theme.module.scss';
import PercentageColors, { colors } from 'util/percentage_colors';
import isNil from 'lodash/isNil';
import styles from './stats.module.scss';
import StatsBar from 'components/stats_bar';

export default class StatsContainer extends React.Component {
  static propTypes = {
    lookup: PropTypes.object
  };

  toNumeric(value) {
    return !isNil(value) ? numeric(value) : '-';
  }

  toPercentage(value) {
    return !isNil(value) ? percentage(value, { maxDigits: 1 }) : '-';
  }

  toRound(value) {
    return !isNil(value) ? round(value * 100, 1) : '-';
  }

  toRoundNum(value) {
    return !isNil(value) ? numeric(round(value || 0, 1)) : '-';
  }

  render() {
    const { count, avgTimes, avgScore, events } = this.props.lookup || {};

    const { scope } = this.props;

    const metrics = [
      [
        {
          name: scope === 'users' ? 'Users' : 'Accounts',
          key: 'count',
          metric: count || '0',
          color: theme.darkTextColor
        }
      ],
      [
        {
          name: 'Events',
          key: 'events',
          metric: events || '0',
          color: theme.darkTextColor
        }
      ],
      [
        {
          name: `Avg times per ${scope === 'users' ? 'user' : 'account'}`,
          key: 'avgTimesPerAccount',
          metric: this.toRoundNum(avgTimes),
          color: theme.darkTextColor
        }
      ],
      [
        {
          name: 'Avg score',
          key: 'avgScore',
          metric: this.toRound(avgScore) || '0',
          percentage: avgScore,
          color: theme.blueDeFrance
        }
      ]
    ];

    return (
      <div className={styles.container}>
        <StatsBar metrics={metrics} />
      </div>
    );
  }
}
