import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import BarChart from 'components/bar_chart';
import { percentage } from 'util/format';

const BAR_COLORS = ['#5ec29f', '#4a90e1', '#f2e335', '#f4aa33'];
const LABELS = [
  'Most Engaged',
  'Engaged',
  'Passive',
  'Least Engaged'
];

class Distribution extends Component {
  static propTypes = {
    counts: PropTypes.array.isRequired,
    total: PropTypes.number.isRequired
  };

  render () {
    const { counts = [], total } = this.props;
    const chartData = counts.reverse().map((datum, index) => ({
      name: `${LABELS[index]} (${percentage(datum.count / total, 1)})`,
      value: datum.count / total,
      fill: BAR_COLORS[index]
    }));

    return (
      <div>
        <h3>Active users</h3>
        <BarChart data={chartData} tickFormatter={percentage} />
      </div>
    );
  }
}

export default Distribution
