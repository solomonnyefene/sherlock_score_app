import React from 'react';
import PropTypes from 'prop-types';
import isNaN from 'lodash/isNaN';

import { percentage as percent } from 'util/format';
import styles from './metrics_card.scss';
import MetricSelector from 'components/select';
import theme from 'lib/ui_common/score_theme.scss';
import Donut from 'components/donut';
import Delta from 'components/delta';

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
    const { metrics, segment } = this.props;
    const metricObj = metrics.find(metric => metric.key === selectedMetric);
    const {
      name,
      metric,
      percentage,
      color,
      key,
      deltaLabel,
      current,
      previous,
      default_delta,
      default_delta_label,
    } = metricObj;

    let preffix;
    if (key === 'activeAccounts' || key === 'numAccounts') {
      preffix = '';
    } else {
      preffix= 'vs ';
    }

    console.log(`segment ${segment}`)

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
          <div className={styles.deltaContainer}>
            <Delta
              current={current}
              previous={previous}
              period={deltaLabel}
              negativeColor={theme.mandy}
              className={styles.delta}
            />
          </div>
        </div>
        {segment && (<div className={styles.defaultDelta}>
          {`${preffix}${default_delta} ${default_delta_label}`}
        </div>)}
      </div>
    )
  }
}
