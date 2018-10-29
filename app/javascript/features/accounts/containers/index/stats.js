import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';

import last from 'lodash/last';
import { numeric, percentage, round } from 'util/format';
import MetricsCard from 'components/metrics_card';
import lookup from 'decorators/simple_lookup';
import theme from 'lib/ui_common/score_theme.scss';
import PercentageColors, { colors } from 'util/percentage_colors';
import isNil from 'lodash/isNil';
import styles from './stats.scss';

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/accounts/stats`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
);

@lookup({ path, shouldUpdate })
@observer
export default class StatsContainer extends React.Component {
  static propTypes = {
    lookup: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  render () {
    const {
      total_accounts,
      current_active_accounts,
      previous_active_accounts,
      current_average_score,
      previous_average_score,
      current_average_total_score,
      previous_average_total_score,
      active_users,
      previous_active_users,
      active_users_percentage,
      previous_active_users_percentage
    } = (this.props.lookup || {});

    let activeAccountsDelta, avgScoreDelta, totalScoreDelta, activeUsersPercentDelta, activeUsersDelta;
    if (this.props.lookup) {
      activeAccountsDelta = (current_active_accounts - previous_active_accounts) / previous_active_accounts;
      avgScoreDelta = (current_average_score - previous_average_score) / previous_average_score;
      totalScoreDelta = (current_average_total_score - previous_average_total_score) / previous_average_total_score;
      activeUsersPercentDelta = (active_users_percentage - previous_active_users_percentage) / previous_active_users_percentage;
      activeUsersDelta = (active_users - previous_active_users) / previous_active_users;
    }

    const accountCountMetrics = [
      {
        name: 'Active accounts',
        key: 'activeAccounts',
        metric: !isNil(current_active_accounts)
          ? numeric(current_active_accounts)
          : '-',
        delta: activeAccountsDelta,
        color: theme.darkTextColor
      },
      {
        name: 'Number of accounts',
        key: 'numAccounts',
        metric: !isNil(total_accounts)
          ? numeric(total_accounts)
          : '-',
        color: theme.darkTextColor
      }
    ];

    const scoreMetrics = [
      {
        name: 'Average score',
        key: 'avgScore',
        metric: !isNil(current_average_score)
          ? round(current_average_score * 100, 1)
          : '-',
        percentage: current_average_score,
        delta: avgScoreDelta,
        color: current_average_score
          ? PercentageColors(current_average_score * 100)
          : last(colors)
      },
      {
        name: 'Average total score',
        key: 'totalScore',
        metric: !isNil(current_average_total_score)
          ? numeric(current_average_total_score)
          : '-',
        delta: totalScoreDelta,
        color: theme.yellowSea
      }
    ];

    const userMetrics = [
      {
        name: 'Avg % of users active',
        key: 'avgUsersActivePercentage',
        metric: !isNil(active_users_percentage)
          ? percentage(active_users_percentage, { maxDigits: 1 })
          : '-',
        delta: activeUsersPercentDelta,
        color: theme.deepLilac
      },
      {
        name: 'Average active users',
        key: 'avgActiveUsers',
        metric: !isNil(active_users) ? numeric(active_users) : '-',
        delta: activeUsersDelta,
        color: theme.deepLilac
      }
    ];

    return (
      <div className={styles.metricCardsContainer}>
        <MetricsCard metrics={accountCountMetrics} />
        <MetricsCard metrics={scoreMetrics} />
        <MetricsCard metrics={userMetrics} />
      </div>
    );
  }
}

