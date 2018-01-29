import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import BarChart from 'components/bar_chart';

import styles from '../index.scss';

class LoadingChart extends Component {
  static propTypes = {
    header: PropTypes.string,
    labels: PropTypes.array.isRequired
  };

  static defaultProps = {
    header: 'Loading…'
  };

  render () {
    const { header, labels } = this.props;
    const chartData = new Array(labels.length).fill(0).map((_, index) => ({
      name: labels[index],
      value: 0,
      fill: '#eee'
    }));

    return (
      <div className={classNames(styles.distribution, styles.cell)}>
        <div className={styles.tabs}>{header}</div>
        <h3>Active users</h3>
        <BarChart data={chartData} />
      </div>
    );
  }
}

export default LoadingChart;
