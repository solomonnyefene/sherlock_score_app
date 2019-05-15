import React from "react";
import PropTypes from "prop-types";
import { observer, PropTypes as MobxTypes } from "mobx-react";

import last from "lodash/last";
import { numeric, percentage, round } from "util/format";
import MetricsCard from "components/metrics_card";
import lookup from "decorators/simple_lookup";
import theme from "lib/ui_common/score_theme.scss";
import PercentageColors, { colors } from "util/percentage_colors";
import isNil from "lodash/isNil";
import styles from './stats.scss'

const path = ({ scoresStore, segment }) => {
  const scoreId = scoresStore.currentScoreId;
  let url = `/app/scores/${scoreId}/accounts-stats`;
  if (!isNil(segment)) {
    url += `?segment=${segment}`;
  }

  return url;
};

const shouldUpdate = (prevProps, props) =>
  prevProps.currentScore.id !== props.currentScore.id ||
  prevProps.segment !== props.segment;

@lookup({ path, shouldUpdate })
@observer
export default class StatsContainer extends React.Component {
  static propTypes = {
    lookup: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired,
    segment: PropTypes.number
  };

  toNumeric(value) {
    return !isNil(value) ? numeric(value) : "-";
  }

  toPercentage(value) {
    return !isNil(value) ? percentage(value, { maxDigits: 1 }) : "-";
  }

  toRound(value) {
    return !isNil(value) ? round(value * 100, 1) : "-";
  }

  toRoundNum(value) {
    return !isNil(value) ? numeric(round(value || 0, 1)) : "-";
  }

  render() {
    const {
      total_accounts,
      active_accounts,
      active_accounts_last_period,
      avg_score,
      avg_score_last_period,
      avg_active_users,
      avg_active_users_last_period,
      avg_active_users_percent,
      avg_active_users_percent_last_period,
      avg_adoption_rate,
      avg_overall_adoption_rate,
      avg_activation_rate,
      all_total_accounts,
      all_active_accounts,
      all_avg_score,
      all_avg_active_users,
      all_avg_active_users_percent,
      all_avg_adoption_rate,
      all_avg_overall_adoption_rate,
      all_avg_activation_rate
    } = this.props.lookup || {};

    const {
      segment,
      scoresStore: {
        currentScore: { lookback }
      }
    } = this.props;

    const deltaLabel = lookback > 1 ? `${lookback} days ago` : "yesterday";

    const accountCountMetrics = [
      {
        name: "Active accounts",
        key: "activeAccounts",
        metric: this.toNumeric(active_accounts),
        current: active_accounts,
        previous: active_accounts_last_period,
        color: theme.darkTextColor,
      }
    ];

    const eventCountMetrics = [
      {
        name: "Average score",
        key: "avgScore",
        metric: this.toRound(avg_score),
        percentage: avg_score,
        current: avg_score,
        previous: avg_score_last_period,
        color: avg_score ? PercentageColors(avg_score * 100) : last(colors),
      }
    ];

    const AvgTimesPerAccountMetrics = [
      {
        name: "Average % of users active",
        key: "avgUsersActivePercentage",
        metric: this.toPercentage(avg_active_users_percent),
        current: avg_active_users_percent,
        previous: avg_active_users_percent_last_period,
        color: theme.deepLilac,
      }
    ];

    const AvgScoreMetrics = [
      {
        name: "Average % of users active",
        key: "avgUsersActivePercentage",
        metric: this.toPercentage(avg_active_users_percent),
        current: avg_active_users_percent,
        previous: avg_active_users_percent_last_period,
        color: theme.deepLilac,
      }
    ];

    return (
      <div className={styles.container}>
        {[
          accountCountMetrics,
          eventCountMetrics,
          AvgTimesPerAccountMetrics,
          AvgScoreMetrics
        ].map(metricArray => (
          <MetricsCard key={metricArray[0].key} metrics={metricArray} />
        ))}
      </div>
    );
  }
}
