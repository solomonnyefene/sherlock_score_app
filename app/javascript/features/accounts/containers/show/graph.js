import React from 'react';
import { observer } from 'mobx-react';
import { graphql } from 'react-apollo';
import gql from 'graphql-tag';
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
import { track } from 'util/track';

const DATE_FORMAT = 'll';

const getGraphData = (scoreKey, scoreOverTime, range, lastExport) => {
  moment.locale();

  return createRange(range)
  .map(daysAgo => scoreOverTime.find(s => s.daysAgo === daysAgo) || ({ daysAgo, [scoreKey]: 0 }))
  .reverse()
  .map(({ daysAgo, ...props }) => {
    const score = props[scoreKey];
    const roundedScore = round(score * 100, 1);
    const date = moment(lastExport).subtract(daysAgo, 'days').format(DATE_FORMAT);

    return {
      date,
      score: roundedScore
    }
  })
};

const COLORS = [
  theme.percent0,
  theme.percent20,
  theme.percent40,
  theme.percent60,
  theme.percent80,
  theme.percent100
];

const METRICS = {
  avgScore: {
    name: 'avgScore',
    title: 'Average score',
    graphTitle: 'Average score over time',
    graphData: getGraphData.bind(null, 'avgScore'),
    color: theme.carribbeanGreen,
    getMetricColor: (account) => COLORS[Math.ceil((account.score * 100) / 20)],
    getMetric: (account) => round((account.score || 0) * 100, 1),
    getMaxRange: () => 100
  },
  totalScore: {
    name: 'totalScore',
    title: 'Total score',
    graphTitle: 'Total score over time',
    graphData: getGraphData.bind(null, 'totalScore'),
    color: theme.blueDeFrance,
    getMetric: (account) => round(get(account, 'scoreOverTime[0].totalScore', 0) * 100, 0),
    getPercentage: () => 0,
    getMaxRange: (dataMax) => Math.ceil(dataMax * 1.1)
  }
};

const METRIC_OPTIONS = [
  { key: 'avgScore', name: 'Average score' },
  { key: 'totalScore', name: 'Total score' }
];

const OPTIONS = [
  { name: 'Last 30 days', key: 30 },
  { name: 'Last 60 days', key: 60 },
  { name: 'Last 90 days', key: 90 }
];

const QUERY = gql`
  query Account($id: Int!, $scoreId: Int!) {
    account(id: $id, score_id: $scoreId) {
      id
      score
      scoreOverTime: score_over_time {
        daysAgo: days_ago
        avgScore: avg_score
        totalScore: total_score
      }
    }
  }
`

const stores = {
  scoresStore: 'scoresStore'
};

const options = ({ scoresStore, id }) => ({
  variables: {
    id: parseInt(id, 10),
    scoreId: scoresStore.currentScoreId
  }
});

@injectStores(stores)
@observer
@graphql(QUERY, { options })
export default class GraphContainer extends React.Component {
  state = {
    metric: 'avgScore',
    period: 30
  };

  handleChangePeriod = ({ key }) => {
    this.setState({ period: key });
  };

  handleChangeMetric = (metric) => {
    track('Toggled account score overtime');
    this.setState({ metric })
  };

  render() {
    const { account } = this.props.data;
    const metric = METRICS[this.state.metric];

    let graphData;
    let score;
    let percentage;
    let improvement;
    let positiveImprovement;
    let donutColor = metric.color;

    if (account) {
      score = metric.getMetric(account);
      percentage = metric.getPercentage ? metric.getPercentage(account) : score;
      graphData = metric.graphData(
        account.scoreOverTime,
        this.state.period,
        this.context.lastExport
      );
      
      const graphDataLength = graphData.length;
      const final = graphData[graphDataLength - 1].score;
      const initial = graphData[graphDataLength - 2].score;
      const delta = ((final - initial) / initial) * 100;
      improvement = isFinite(delta) ? round(Math.abs(delta), 1).toString() : '∞';
      positiveImprovement = delta > 0 && styles.positive;

      if (metric.getMetricColor) {
        donutColor = metric.getMetricColor(account);
      }
    }

    return (
      <React.Fragment>
        <div className={styles.chartHeader}>
          <MetricSelect
            key={metric.name}
            containerClass={styles.metricSelectContainer}
            valueClass={styles.metricSelectValue}
            options={METRIC_OPTIONS}
            onChange={this.handleChangeMetric}
            value={metric.name}
          />
        </div>
        <div className={styles.chartBody}>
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
                  animationDuration={1000}
                  domain={[0, metric.getMaxRange]}
                />
              )}
            </div>
          </div>
        </div>
      </React.Fragment>
    )
  }
}
