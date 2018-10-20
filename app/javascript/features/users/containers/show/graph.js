import React from 'react';
import { observer } from 'mobx-react';
import { graphql } from 'react-apollo';
import moment from 'moment';
import createRange from 'lodash/range';
import get from 'lodash/get';
import Select from 'components/km_select';
import MetricSelect from 'components/select';

import { injectStores } from 'lib/stores';
import theme from '../../../../lib/ui_common/score_theme.scss';
import LineChart from 'components/charts/line';
import Donut from 'components/donut';
import styles from './graph.scss';
import { round } from 'util/format';

const DATE_FORMAT = 'll';

const COLORS = [
  theme.percent0,
  theme.percent20,
  theme.percent40,
  theme.percent60,
  theme.percent80,
  theme.percent100
];

const OPTIONS = [
  { name: 'Last 30 days', key: 30 },
  { name: 'Last 60 days', key: 60 },
  { name: 'Last 90 days', key: 90 }
];

export default class GraphContainer extends React.Component {
  state = {
    period: 30
  };

  handleChangePeriod = ({ key }) => {
    this.setState({ period: key });
  };

  getGraphData = (scoreOverTime, range, lastExport) => {
    moment.locale();
  
    return createRange(range)
    .map(daysAgo => scoreOverTime.find(s => s.days_ago === daysAgo) || ({ daysAgo, score: 0 }))
    .reverse()
    .map(({ daysAgo, ...props }) => {
      const score = props.score;
      const roundedScore = round(score * 100, 1);
      const date = moment(lastExport).subtract(daysAgo, 'days').format(DATE_FORMAT);
  
      return {
        date,
        score: roundedScore
      }
    })
  };

  render() {
    const { graphData } = this.props;

    let score;
    let improvement;
    let positiveImprovement;
    let donutColor = COLORS[0];
    let mappedGraphData;
  
    if (graphData) {
      score = round(graphData.score * 100, 1);
      donutColor = COLORS[Math.ceil(score / 20)];
      mappedGraphData = this.getGraphData(
        graphData.score_over_time,
        this.state.period,
        this.context.lastExport
      );
    
      const graphDataLength = mappedGraphData.length;
      const final = mappedGraphData[graphDataLength - 1].score;
      const initial = mappedGraphData[graphDataLength - 2].score;
      const delta = ((final - initial) / initial) * 100;
      improvement = isFinite(delta) ? round(Math.abs(delta), 1).toString() : '∞';
      positiveImprovement = delta > 0 && styles.positive;
    }

    return (
      <React.Fragment>
        <div className={styles.chartHeader}>
          Score
        </div>
        <div className={styles.chartBody}>
          <div className={styles.chartMetrics}>
            <div className={styles.pieAndLabel}>
              <div className={styles.donutWrapper}>
                <Donut
                  percent={score}
                  text={score ? score : '-'}
                  fillColor={donutColor}
                  textColor={donutColor}
                  bottomLabel="Average score"
                  radius={70}
                  strokeWidth={10}
                  bottomTextColor={theme.lightTextColor}
                />
              </div>
              <div className={styles.numberWrapper}>
                {improvement && (
                  <React.Fragment>
                    <span className={`${styles.number} ${positiveImprovement}`}>
                      {positiveImprovement ? '+' : '-'}{improvement}%
                    </span>
                    {'  '} vs yesterday
                  </React.Fragment>
                )}
              </div>
            </div>
          </div>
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
                  animationDuration={1000}
                />
              )}
            </div>
          </div>
        </div>
      </React.Fragment>
    )
  }
}
