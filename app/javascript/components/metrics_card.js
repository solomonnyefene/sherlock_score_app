import React from 'react';
import PropTypes from 'prop-types';

import styles from './metrics_card.scss';
import MetricSelector from 'components/select';
import theme from 'lib/ui_common/score_theme.scss';
import Donut from 'components/donut';

export default class MetricsCard extends React.Component {
  static propTypes = {
    metrics: PropTypes.arrayOf(PropTypes.shape({
      name: PropTypes.string.isRequired,
      key: PropTypes.string.isRequired,
      metric: PropTypes.number.isRequired,
      percentage: PropTypes.number.isRequired,
      delta: PropTypes.number.isRequired,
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
    const {
      name, metric, percentage, delta, color, key, deltaLabel
    } = metrics.find(metric => metric.key === selectedMetric);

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
            {metric}
          </span>
          { percentage && (
            <div className={styles.donutWrapper}>
              <Donut
                percent={percentage}
                radius={styles.metricDonutSize / 2}
                strokeWidth={6}
                showNum={false}
              />
            </div>
          )}
          <div className={styles.deltaContainer}>
            <span style={{ color: deltaColor }}>
              {`${delta >= 0 ? '+' : ''}${delta * 100}%`}
            </span>
            <span className={styles.delta}>
              {label}
            </span>
          </div>
        </div>
      </div>
    )
  }
}
