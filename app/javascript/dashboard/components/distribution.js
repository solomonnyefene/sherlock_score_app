import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { withRouter } from 'react-router-dom'
import { find, kebabCase } from 'lodash';
import classNames from 'classnames';
import BarChart from 'components/bar_chart';
import { percentage } from 'util/format';
import lookup from 'decorators/lookup';

const BAR_COLORS = {
  1: '#f4aa33', // orange (Least Engaged)
  2: '#f2e335', // yellow (Passive)
  3: '#4a90e1', // blue   (Engaged)
  4: '#5ec29f'  // green  (Most Engaged)
};

const LABELS = {
  1: 'Least Engaged',
  2: 'Passive',
  3: 'Engaged',
  4: 'Most Engaged'
};

class Distribution extends Component {
  static propTypes = {
    quantiles: PropTypes.array.isRequired,
    total: PropTypes.number.isRequired
  };

  _linkToSegment ({ activePayload: [{ payload: { segmentId } }] }) {
    const { history } = this.props;

    history.push(`/segments/${ segmentId }`);
  }

  render () {
    const { quantiles, total } = this.props;
    const chartData = quantiles.map(({ bucket, count, segmentId }) => ({
      name: `${LABELS[bucket]} (${percentage(count / total, 1)})`,
      value: count / total,
      fill: BAR_COLORS[bucket],
      segmentId
    }));

    return (
      <div>
        <h3>Active users</h3>
        <BarChart
          data={chartData}
          tickFormatter={percentage}
          onClick={e => this._linkToSegment(e)}
        />
      </div>
    );
  }
}

export default withRouter(Distribution);
