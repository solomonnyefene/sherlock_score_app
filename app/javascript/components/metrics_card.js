import React from 'react';
import PropTypes from 'prop-types';
import isNaN from 'lodash/isNaN';

import { percentage as percent } from 'util/format';
import styles from './metrics_card.scss';
import MetricSelector from 'components/select';
import theme from 'lib/ui_common/score_theme.scss';
import Donut from 'components/donut';

export default class MetricsCard extends React.Component {
  static propTypes = {
    metrics: PropTypes.arrayOf(PropTypes.shape({
      name: PropTypes.string.isRequired,
      key: PropTypes.string.isRequired,
      metric: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      percentage: PropTypes.number,
      delta: PropTypes.number,
      deltaLabel: PropTypes.string,
      color: PropTypes.string.isRequired,
    })).isRequired,
  };

  state = {
    selectedMetric: this.props.metrics[0].key
  };

  handleChangeMetric = (selectedMetric) => {
    this.setState({ selectedMetric });
  }

  render() {
    const { selectedMetric } = this.state;
    const { metrics } = this.props;
    const metricObj = metrics.find(metric => metric.key === selectedMetric);
    const {
      name, metric, percentage, color, key, deltaLabel
    } = metricObj;

    const delta = isNaN(metricObj.delta) ? null : metricObj.delta;
    const deltaColor = delta >= 0 ? theme.carribbeanGreen : theme.mandy;
    const label = deltaLabel || 'vs yesterday';

    return (
      <div className={styles.cardContainer}>
        { metrics.length > 1 ? (
          <MetricSelector
            key={metric}
            containerClass={styles.metricSelectContainer}
            valueClass={styles.metricSelectValue}
            options={metrics}
            onChange={this.handleChangeMetric}
            value={key}
          />
        ) : (
          <h5>{name}</h5>
        )}
        <div className={styles.dataContainer}>
          <span className={styles.metric} style={{ color }}>
            {metric ? metric : '-'}
          </span>
          { percentage ? (
            <div className={styles.donutWrapper}>
              <Donut
                percent={percentage * 100}
                radius={styles.metricDonutSize / 2}
                strokeWidth={6}
                showNum={false}
              />
            </div>
          ) : null}
          { delta ? ( 
          <div className={styles.deltaContainer}>
            <span style={{ color: deltaColor }}>
              {`${delta >= 0 ? '+' : ''}${percent(delta, { maxDigits: 1 })}`}
            </span>
            <span className={styles.delta}>
              {label}
            </span>
          </div>
          ) : null}
        </div>
      </div>
    )
  }
}
