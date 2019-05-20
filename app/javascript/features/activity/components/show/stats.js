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
import styles from './stats.scss';

export default class StatsContainer extends React.Component {
  static propTypes = {
    lookup: PropTypes.object,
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
      count,
      avgTimes,
      avgScore,
    } = this.props.lookup || {};

    const {
      segment,
    } = this.props;

    const accountCountMetrics = [
      {
        name: "Accounts",
        key: "accounts",
        metric: count,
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
        metric: this.toRoundNum(avgTimes),
        color: theme.darkTextColor,
      }
    ];

    const AvgScoreMetrics = [
      {
        name: "Avg score",
        key: "avgScore",
        metric: this.toRound(avgScore),
        percentage: avgScore,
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
