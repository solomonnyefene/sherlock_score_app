import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import last from 'lodash/last';
import { numeric, percentage, round } from 'util/format';
import StatsBar from 'components/stats_bar';
import lookup from 'decorators/simple_lookup';
import theme from 'lib/ui_common/score_theme.module.scss';
import PercentageColors, { colors } from 'util/percentage_colors';
import isNil from 'lodash/isNil';

const path = ({ scoresStore, segment }) => {
  const scoreId = scoresStore.currentScoreId;
  let url = `/app/scores/${scoreId}/users-stats`;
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
    return !isNil(value) ? numeric(value) : '-';
  }

  toRound(value) {
    return !isNil(value) ? round(value * 100, 1) : '-';
  }

  render() {
    const {
      total_users,
      active_users,
      active_users_last_period,
      avg_score,
      avg_score_last_period,
      avg_adoption_rate,
      avg_overall_adoption_rate,
      avg_activation_rate,
      all_total_users,
      all_active_users,
      all_avg_score,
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

    const deltaLabel = lookback > 1 ? `${lookback} days ago` : 'yesterday';

    const userMetrics = [
      {
        name: 'Active users',
        key: 'activeUsers',
        metric: this.toNumeric(active_users),
        current: active_users,
        previous: active_users_last_period,
        color: theme.darkTextColor,
        subtitle:
          segment &&
          !isNil(all_active_users) &&
          `vs ${this.toNumeric(all_active_users)} all active users`,
        deltaLabel
      },
      {
        name: 'Total users',
        key: 'numUsers',
        metric: this.toNumeric(total_users),
        color: theme.darkTextColor,
        subtitle:
          segment &&
          !isNil(all_total_users) &&
          `vs ${this.toNumeric(all_total_users)} all users`
      }
    ];

    const scoreMetrics = [
      {
        name: 'Average score',
        key: 'avgUserScore',
        metric: this.toRound(avg_score),
        percentage: avg_score,
        current: avg_score,
        previous: avg_score_last_period,
        color: avg_score ? PercentageColors(avg_score * 100) : last(colors),
        subtitle:
          segment &&
          !isNil(all_avg_score) &&
          `vs ${this.toRound(all_avg_score)} all users average`,
        deltaLabel
      }
    ];

    const adoptionMetrics = [
      {
        name: `Average ${lookback}-day adoption`,
        key: 'adoption',
        metric: percentage(avg_adoption_rate),
        percentage: avg_adoption_rate,
        subtitle:
          segment &&
          !isNil(all_avg_adoption_rate) &&
          `vs ${percentage(all_avg_adoption_rate)} all users average`
      },
      {
        name: 'Average all-time adoption',
        key: 'overallAdoption',
        metric: percentage(avg_overall_adoption_rate),
        percentage: avg_overall_adoption_rate,
        subtitle:
          segment &&
          !isNil(all_avg_overall_adoption_rate) &&
          `vs ${percentage(all_avg_overall_adoption_rate)} all users average`
      },
      {
        name: 'Average Activation rate',
        key: 'activationRate',
        metric: percentage(avg_activation_rate),
        percentage: avg_activation_rate,
        subtitle:
          segment &&
          !isNil(all_avg_activation_rate) &&
          `vs ${percentage(all_avg_activation_rate)} all users average`
      }
    ];

    return <StatsBar metrics={[userMetrics, scoreMetrics, adoptionMetrics]} />;
  }
}
