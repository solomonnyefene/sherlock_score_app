import classnames from 'classnames';
import PropTypes from 'prop-types';
import React from 'react';

import MetricSelector from 'components/select';
import Metric from 'components/metric';
import styles from './metrics_card.module.scss';

export default class MetricsCard extends React.Component {
  static propTypes = {
    metrics: PropTypes.arrayOf(
      PropTypes.shape({
        name: PropTypes.string.isRequired,
        key: PropTypes.string.isRequired,
        metric: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
        percentage: PropTypes.number,
        delta: PropTypes.number,
        deltaLabel: PropTypes.string,
        color: PropTypes.string,
      })
    ).isRequired,
    titleClassnames: PropTypes.string,
    containerClassnames: PropTypes.string,
  };

  state = {
    selectedMetric: this.props.metrics[0].key,
  };

  handleChangeMetric = (selectedMetric) => {
    this.setState({ selectedMetric });
  };

  render() {
    const { selectedMetric } = this.state;
    const { metrics, titleClassnames, containerClassnames } = this.props;

    const metricObj = metrics.find((metric) => metric.key === selectedMetric);
    const { name, metric, key, subtitle } = metricObj;

    const containerClasses = containerClassnames || styles.cardContainer;

    return (
      <div className={containerClasses}>
        {metrics.length > 1 ? (
          <MetricSelector
            key={metric}
            containerClass={styles.metricSelectContainer}
            valueClass={styles.metricSelectValue}
            options={metrics}
            onChange={this.handleChangeMetric}
            value={key}
          />
        ) : (
          <h5 className={classnames(styles.titleStyle, titleClassnames)}>
            {name}
          </h5>
        )}
        <Metric {...this.props} {...metricObj} />
        {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
      </div>
    );
  }
}
