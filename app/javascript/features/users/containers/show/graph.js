import React from 'react';
import moment from 'moment';
import createRange from 'lodash/range';
import last from 'lodash/last';
import isFunction from 'lodash/isFunction';

import Select from 'components/km_select';
import theme from '../../../../lib/ui_common/score_theme.module.scss';
import LineChart from 'components/charts/line';
import Donut from 'components/donut';
import Delta from 'components/delta';
import styles from './graph.module.scss';
import { round } from 'util/format';
import PercentageColors, { colors } from 'util/percentage_colors';

const DATE_FORMAT = 'll';

const OPTIONS = [
  { name: 'Last 30 days', key: 30 },
  { name: 'Last 60 days', key: 60 },
  { name: 'Last 90 days', key: 90 }
];

export default class GraphContainer extends React.Component {
  state = {
    period: 30
  };

  static defaultProps = {
    scoreOverTime: []
  };

  handleChangePeriod = ({ key }) => {
    const { onChangeLookback } = this.props;

    this.setState({ period: key });

    if (isFunction(onChangeLookback)) {
      onChangeLookback(key);
    }
  };

  getGraphData = (scoreOverTime, range, lastExport) => {
    moment.locale();

    return createRange(range)
      .map(
        days_ago =>
          scoreOverTime.find(s => s.days_ago === days_ago) || {
            days_ago,
            score: 0
          }
      )
      .reverse()
      .map(({ days_ago, ...props }) => {
        const score = props.score;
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

  render() {
    const { lookback, scoreOverTime, lite = false } = this.props;

    let score;
    let last_period;
    let donutColor = colors[0];
    let mappedGraphData;

    if (scoreOverTime) {
      mappedGraphData = this.getGraphData(
        scoreOverTime,
        this.state.period,
        this.context.lastExport
      );

      score = last(mappedGraphData).score;
      donutColor = PercentageColors(score);

      const lastPeriodIndex = mappedGraphData.length - lookback - 1;
      last_period =
        mappedGraphData[lastPeriodIndex] &&
        mappedGraphData[lastPeriodIndex].score;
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
                    percent={score}
                    text={score ? score : '-'}
                    fillColor={donutColor}
                    textColor={donutColor}
                    bottomLabel="Score"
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
              <h6>Score over time</h6>
              <div className={styles.selectContainer}>
                <Select
                  options={OPTIONS}
                  value={this.state.period}
                  onChange={this.handleChangePeriod}
                />
              </div>
            </div>
            <div className={styles.chart}>
              {mappedGraphData && (
                <LineChart
                  data={mappedGraphData}
                  lineStroke={theme.carribbeanGreen}
                  hideDate
                  domain={[0, 100]}
                  animationDuration={1000}
                />
              )}
            </div>
          </div>
        </div>
      </React.Fragment>
    );
  }
}
