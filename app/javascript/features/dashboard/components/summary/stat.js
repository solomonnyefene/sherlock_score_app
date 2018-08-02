import React, { Component } from 'react';
import PropTypes from 'prop-types';
import Trend from 'react-trend';

import styles from 'features/dashboard/components/summary/stat.scss';

const GRADIENT = ['#91c5ff', '#4990e1'];

class Stat extends Component {
  static propTypes = {
    title: PropTypes.string.isRequired,
    value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    trend: PropTypes.array
  };

  static defaultProps = {
    value: '-',
  };

  _renderTrend () {
    const { trend = [] } = this.props;

    if (trend.length > 1) {
      return (
        <div className={styles.trend}>
          <Trend
            smooth
            autoDraw
            autoDrawDuration={700}
            autoDrawEasing="ease-out"
            data={trend}
            gradient={GRADIENT}
            radius={10}
            strokeWidth={3}
            strokeLinecap="butt"
          />
        </div>
      );
    }
  }

  render () {
    const { title, value } = this.props;

    return (
      <div className={styles.container}>
        <h3 className={styles.label}>
          {title}
        </h3>
        <p className={styles.result}>
          {value}
        </p>
        {this._renderTrend()}
      </div>
    );
  }
}

export default Stat;
