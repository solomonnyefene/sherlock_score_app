import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { withRouter } from 'react-router-dom'
import { find, kebabCase } from 'lodash';
import classNames from 'classnames';
import BarChart from 'components/bar_chart';
import { percentage } from 'util/format';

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
    counts: PropTypes.array.isRequired,
    total: PropTypes.number.isRequired
  };

  _onClick ({ activeLabel = '' }) {
    //const name = find(LABELS, value => new RegExp(`^${value}`).test(activeLabel));

    //this._linkToSegment(name);
  }

  _linkToSegment (name) {
    const { history } = this.props;

    history.push(`/segments/${ kebabCase(name) }`);
  }

  render () {
    const { counts = [], total } = this.props;
    const chartData = counts.map(({ score_range, count }) => ({
      name: `${LABELS[score_range]} (${percentage(count / total, 1)})`,
      value: count / total,
      fill: BAR_COLORS[score_range]
    }));

    return (
      <div>
        <h3>Active users</h3>
        <BarChart
          data={chartData}
          tickFormatter={percentage}
          onClick={e => this._onClick(e)}
        />
      </div>
    );
  }
}

export default withRouter(Distribution);
