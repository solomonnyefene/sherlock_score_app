import PropTypes from 'prop-types';
import React, { Component } from 'react';
import ScatterChart from './scatter_chart';
import lookup from 'decorators/lookup';
import { round, numeric } from 'util/format';

@lookup({
  id: 'dashboardSummary',
  path: ({ score }) => `/scores/${score.id}/dashboard/summary`
})
export default class Insights extends Component {
  static propTypes = {
    total: PropTypes.number.isRequired
  };

  render() {
    const { dashboardSummary } = this.props;
    const { data: { activeUserCount } } = dashboardSummary;
    const totalUsers = numeric(round(activeUserCount));

    return (
      <div>
        <h1>{totalUsers} Active Users</h1>
        <ScatterChart />
      </div>
    );
  }
}
