import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';

import last from 'lodash/last';
import { numeric, percentage, round } from 'util/format';
import StatsBar from 'components/stats_bar';
import lookup from 'decorators/simple_lookup';
import theme from 'lib/ui_common/score_theme.scss';
import PercentageColors, { colors } from 'util/percentage_colors';
import isNil from 'lodash/isNil';

const path = ({ scoresStore, segment }) => {
  const scoreId = scoresStore.currentScoreId;
  let url = `/app/scores/${scoreId}/accounts-stats`;
  if (!isNil(segment)) {
    url += `?segment=${segment}`
  }

  return url;
};

const shouldUpdate = (prevProps, props) => (
  (prevProps.currentScore.id !== props.currentScore.id) ||
  (prevProps.segment !== props.segment)
);

@lookup({ path, shouldUpdate })
@observer
export default class StatsContainer extends React.Component {
  static propTypes = {
    lookup: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired,
    segment: PropTypes.number,
  };

  toNumeric(value) {
    return !isNil(value) ? numeric(value) : '-';
  }

  toPercentage(value) {
    return !isNil(value) ? percentage(value, { maxDigits: 1 }) : '-';
  }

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
      avg_active_users_percentage_yesterday,
      default_total_accounts,
      default_active_accounts,
      default_avg_score,
      default_avg_total_score,
      default_avg_active_users,
      default_avg_active_users_percentage,
    } = (this.props.lookup || {});

    const { segment } = this.props;

    const accountCountMetrics = [
      {
        name: 'Active accounts',
        key: 'activeAccounts',
        metric: this.toNumeric(active_accounts),
        current: active_accounts,
        previous: active_accounts_yesterday,
        color: theme.darkTextColor,
        default_delta: this.toPercentage(active_accounts / default_active_accounts),
        default_delta_label: `of ${this.toNumeric(default_active_accounts)} active accounts`
      },
      {
        name: 'Total accounts',
        key: 'numAccounts',
        metric: this.toNumeric(total_accounts),
        color: theme.darkTextColor,
        default_delta: this.toPercentage(total_accounts / default_total_accounts),
        default_delta_label: `of ${this.toNumeric(default_total_accounts)} total accounts`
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
        current: avg_score,
        previous: avg_score_yesterday,
        color: avg_score
          ? PercentageColors(avg_score * 100)
          : last(colors),
        default_delta: !isNil(default_avg_score)
          ? round(default_avg_score * 100, 1)
          : '-',
        default_delta_label: "all accounts average"
      },
      {
        name: 'Average total score',
        key: 'totalScore',
        metric: !isNil(avg_total_score)
          ? numeric(avg_total_score)
          : '-',
        current: avg_total_score,
        previous: avg_total_score_yesterday,
        color: theme.yellowSea,
        default_delta: !isNil(default_avg_total_score)
          ? numeric(default_avg_total_score)
          : '-',
        default_delta_label: "all accounts average"
      }
    ];

    const userMetrics = [
      {
        name: 'Average % of users active',
        key: 'avgUsersActivePercentage',
        metric: !isNil(avg_active_users_percentage)
          ? percentage(avg_active_users_percentage, { maxDigits: 1 })
          : '-',
        current: avg_active_users_percentage,
        previous: avg_active_users_percentage_yesterday,
        color: theme.deepLilac,
        default_delta: !isNil(default_avg_active_users_percentage)
          ? percentage(default_avg_active_users_percentage, { maxDigits: 1 })
          : '-',
        default_delta_label: "all accounts average"
      },
      {
        name: 'Average number of active users',
        key: 'avgActiveUsers',
        metric: !isNil(avg_active_users)
          ? numeric(round(avg_active_users || 0, 1))
          : '-',
        current: avg_active_users,
        previous: avg_active_users_yesterday,
        color: theme.deepLilac,
        default_delta: !isNil(default_avg_active_users)
          ? numeric(round(default_avg_active_users || 0, 1))
          : '-',
        default_delta_label: "all accounts average"
      }
    ];

    return (
      <StatsBar metrics={[accountCountMetrics, scoreMetrics, userMetrics]} segment={segment}/>
    );
  }
}
