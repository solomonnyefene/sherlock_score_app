import React from 'react';
import moment from 'moment';
import createRange from 'lodash/range';
import find from 'lodash/find';
import isFunction from 'lodash/isFunction';
import Select from 'components/km_select';
import MetricSelect from 'components/select';

import theme from 'lib/ui_common/score_theme.module.scss';
import LineChart from 'components/charts/line';
import Donut from 'components/donut';
import Delta from 'components/delta';
import styles from './graph.module.scss';
import { round } from 'util/format';
import { track } from 'util/track';
import PercentageColors from 'util/percentage_colors';

const DATE_FORMAT = 'll';

const getGraphData = (scoreKey, scoreOverTime, range, lastExport) => {
  moment.locale();

  return createRange(range)
    .map(
      days_ago =>
        scoreOverTime.find(s => s.days_ago === days_ago) || {
          days_ago,
          [scoreKey]: 0
        }
    )
    .reverse()
    .map(({ days_ago, ...props }) => {
      const score = props[scoreKey];
      const roundedScore = round(score * 100, 1);
      const date = moment(lastExport)
        .subtract(days_ago, 'days')
        .format(DATE_FORMAT);

      return {
        date,
        score: roundedScore
      };
    });
};

const METRICS = {
  score: {
    name: 'score',
    title: 'Score',
    graphTitle: 'Score over time',
    graphData: getGraphData.bind(null, 'score'),
    color: theme.carribbeanGreen,
    getMetricColor: score => PercentageColors(score),
    getMetric: scoreOverTime => {
      const scoreToday = find(scoreOverTime, { days_ago: 0 }) || {};
      const score = scoreToday.score || 0;

      return round(score * 100, 1);
    },
    getMaxRange: () => 100
  }
};

const METRIC_OPTIONS = [{ key: 'score', name: 'Score' }];

const OPTIONS = [
  { name: 'Last 30 days', key: 30 },
  { name: 'Last 60 days', key: 60 },
  { name: 'Last 90 days', key: 90 }
];

export default class GraphContainer extends React.Component {
  state = {
    metric: 'score',
    period: 30
  };

  handleChangePeriod = ({ key }) => {
    const { onChangeLookback } = this.props;

    this.setState({ period: key });

    if (isFunction(onChangeLookback)) {
      onChangeLookback(key);
    }
  };

  handleChangeMetric = metric => {
    track('Toggled account score overtime');
    this.setState({ metric });
  };

  render() {
    const { lookback, scoreOverTime, lite = false } = this.props;
    const metric = METRICS[this.state.metric];

    let graphData;
    let score;
    let percentage;
    let last_period;
    let donutColor = metric.color;

    if (scoreOverTime) {
      score = metric.getMetric(scoreOverTime);
      percentage = metric.getPercentage
        ? metric.getPercentage(scoreOverTime)
        : score;
      graphData = metric.graphData(
        scoreOverTime,
        this.state.period,
        this.context.lastExport
      );

      const lastPeriodIndex = graphData.length - lookback - 1;
      last_period =
        graphData[lastPeriodIndex] && graphData[lastPeriodIndex].score;

      if (metric.getMetricColor) {
        donutColor = metric.getMetricColor(score);
      }
    }

    const period = lookback > 1 ? `${lookback} days ago` : 'yesterday';

    return (
      <React.Fragment>
        {!lite && <div className={styles.chartHeader}>Score</div>}
        <div className={styles.chartBody}>
          {!lite && (
            <div className={styles.chartMetrics}>
              <div className={styles.pieAndLabel}>
                <div className={styles.donutWrapper}>
                  <Donut
                    percent={percentage}
                    text={score ? score : '-'}
                    fillColor={donutColor}
                    textColor={donutColor}
                    bottomLabel={metric.title}
                    radius={70}
                    strokeWidth={10}
                    bottomTextColor={theme.lightTextColor}
                  />
                </div>
                <div className={styles.numberWrapper}>
                  <Delta
                    current={score}
                    previous={last_period}
                    period={period}
                  />
                </div>
              </div>
            </div>
          )}
          <div className={styles.chartContainer}>
            <div className={styles.chartTitle}>
              <h6>{metric.graphTitle}</h6>
              <div className={styles.selectContainer}>
                <Select
                  options={OPTIONS}
                  value={this.state.period}
                  onChange={this.handleChangePeriod}
                />
              </div>
            </div>
            <div className={styles.chart}>
              {graphData && (
                <LineChart
                  data={graphData}
                  lineStroke={metric.color}
                  hideDate
                  domain={[0, 100]}
                  animationDuration={1000}
                  domain={[0, metric.getMaxRange]}
                />
              )}
            </div>
          </div>
        </div>
      </React.Fragment>
    );
  }
}
