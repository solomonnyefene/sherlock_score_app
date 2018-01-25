import PropTypes from 'prop-types';
import React, { Component } from 'react';
import ScatterChart from './scatter_chart';

export default class Insights extends Component {
  static propTypes = {
    total: PropTypes.number.isRequired
  };

  render() {
    const { total } = this.props;

    return (
      <div>
        <h1>{total} Active Users</h1>
        <ScatterChart />
      </div>
    );
  }
}
