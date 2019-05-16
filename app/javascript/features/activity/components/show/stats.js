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
        name: "Accounts",
        key: "accounts",
        metric: 100,
        color: theme.darkTextColor,
      }
    ];

    const eventCountMetrics = [
      {
        name: "Events",
        key: "events",
        metric: 200,
        color: theme.darkTextColor,
      }
    ];

    const AvgTimesPerAccountMetrics = [
      {
        name: "Avg times account",
        key: "avgTimesPerAccount",
        metric: 2.3,
        color: theme.darkTextColor,
      }
    ];

    const AvgScoreMetrics = [
      {
        name: "Avg score",
        key: "avgScore",
        metric: 67,
        percentage: 0.67,
        color: theme.blueDeFrance,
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
