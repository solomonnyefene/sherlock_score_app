import React, { Component } from 'react';
import PropTypes from 'prop-types';
import BarChart from 'components/bar_chart';

import styles from 'features/dashboard/components/loading/bar_chart.module.scss';

class LoadingBarChart extends Component {
  static propTypes = {
    header: PropTypes.string,
    labels: PropTypes.array.isRequired,
  };

  static defaultProps = {
    header: 'Loading…',
  };

  render () {
    const { header, labels } = this.props;
    const data = labels.map(name => ({ name, value: 0, fill: '#eee' }));

    return (
      <div className={styles.container}>
        <h1 className={styles.header}>{header}</h1>
        <BarChart data={data} />
      </div>
    );
  }
}

export default LoadingBarChart;
