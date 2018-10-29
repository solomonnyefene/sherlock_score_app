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
      active_accounts,
      active_accounts_yesterday,
      avg_score,
      avg_score_yesterday,
      avg_total_score,
      avg_total_score_yesterday,
      avg_active_users,
      avg_active_users_yesterday,
      avg_active_users_percentage,
      avg_active_users_percentage_yesterday
    } = (this.props.lookup || {});

    let activeAccountsDelta, avgScoreDelta, totalScoreDelta, activeUsersPercentDelta, activeUsersDelta;
    if (this.props.lookup) {
      activeAccountsDelta = (active_accounts - active_accounts_yesterday) / active_accounts_yesterday;
      avgScoreDelta = (avg_score - avg_score_yesterday) / avg_score_yesterday;
      totalScoreDelta = (avg_total_score - avg_total_score_yesterday) / avg_total_score_yesterday;
      activeUsersPercentDelta = (avg_active_users_percentage - avg_active_users_percentage_yesterday) / avg_active_users_percentage_yesterday;
      activeUsersDelta = (avg_active_users - avg_active_users_yesterday) / avg_active_users_yesterday;
    }

    const accountCountMetrics = [
      {
        name: 'Active accounts',
        key: 'activeAccounts',
        metric: !isNil(active_accounts)
          ? numeric(active_accounts)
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
        metric: !isNil(avg_score)
          ? round(avg_score * 100, 1)
          : '-',
        percentage: avg_score,
        delta: avgScoreDelta,
        color: avg_score
          ? PercentageColors(avg_score * 100)
          : last(colors)
      },
      {
        name: 'Average total score',
        key: 'totalScore',
        metric: !isNil(avg_total_score)
          ? numeric(avg_total_score)
          : '-',
        delta: totalScoreDelta,
        color: theme.yellowSea
      }
    ];

    const userMetrics = [
      {
        name: 'Average % of users active',
        key: 'avgUsersActivePercentage',
        metric: !isNil(avg_active_users_percentage)
          ? percentage(avg_active_users_percentage, { maxDigits: 1 })
          : '-',
        delta: activeUsersPercentDelta,
        color: theme.deepLilac
      },
      {
        name: 'Average active users',
        key: 'avgActiveUsers',
        metric: !isNil(avg_active_users)
          ? numeric(round(avg_active_users || 0, 1))
          : '-',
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

