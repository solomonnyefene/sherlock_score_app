import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';
import BarChart from 'components/bar_chart';
import { percentage } from 'util/format';

import styles from 'features/dashboard/components/chart_with_tabs/distribution.scss';

const BUCKETS = {
  1: {
    fill: '#f4aa33', // orange
    label: 'Least Engaged',
    segmentId: 4,
  },
  2: {
    fill: '#f2e335', // yellow
    label: 'Passive',
    segmentId: 3,
  },
  3: {
    fill: '#4a90e1', // blue
    label: 'Engaged',
    segmentId: 2,
  },
  4: {
    fill: '#5ec29f', // green
    label: 'Most Engaged',
    segmentId: 1,
  },
};

@observer
class Distribution extends Component {
  static propTypes = {
    quantiles: PropTypes.array.isRequired,
    onClick: PropTypes.func,
  };

  static defaultProps = {
    onClick: noop,
  };

  render () {
    const { quantiles, total, onClick } = this.props;
    const chartData = quantiles.map(({ bucket, count }) => {
      const { label, fill, segmentId } = BUCKETS[bucket];

      return {
        name: `${label} (${percentage(count / total, 1)})`,
        value: count / total,
        fill,
        segmentId,
      };
    });

    return (
      <div>
        <h3 className={styles.title}>Active users</h3>
        <BarChart
          data={chartData}
          tickFormatter={percentage}
          onClick={onClick}
        />
      </div>
    );
  }
}

export default Distribution;
