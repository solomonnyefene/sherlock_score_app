import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Line } from 'recharts';
import moment from 'moment';
import { round } from 'util/format';
import { sortBy } from 'lodash';
import Select from 'components/core/select';

import styles from 'components/charts/line.scss';
import chartStyles from 'features/dashboard/components/chart_with_tabs/overtime.scss';

const DATE_FORMAT = 'll';
const DATA_X = {
  avg_score: 'Avg Score',
  total_score: 'Total Score',
  active_users: 'Active Users',
};
const DATA_Y = 'Date';
const CHART_MULTIPLIERS = {
  avg_score: 100,
  total_score: 100,
  active_users: 1
};
const RANGE_BUFFER = 0.1;
const RANGE = [
  dataMin => round(dataMin - (dataMin * RANGE_BUFFER), 0),
  dataMax => round(dataMax + (dataMax * RANGE_BUFFER), 0)
];

const XAxisTick = ({ x, y, stroke, payload }) => {
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        className={styles.label}
        x={0}
        y={0}
        dy={16}
        textAnchor="middle"
      >
        {payload.value}
      </text>
    </g>
  );
}

const YAxisTick = ({ x, y, stroke, payload }) => {
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        className={styles.label}
        x={0}
        y={0}
        dy={4}
        textAnchor="middle"
      >
        {payload.value}
      </text>
    </g>
  );
}

const OPTIONS = [
  { value: 'total_score', label: 'Total score over time', },
  { value: 'avg_score', label: 'Average score over time', },
  { value: 'active_users', label: 'Active users over time', },
];

class OverTime extends Component {
  static propTypes = {
    activeUsersOverTime: PropTypes.array.isRequired,
    scoreOverTime: PropTypes.array.isRequired,
    lastExportedAt: PropTypes.string,
  };

  static defaultProps = {
    lastExportedAt: moment().subtract(1, 'day').toISOString(),
  };

  state = {
    chartType: 'total_score',
  };

  _getChartData () {
    const { chartType } = this.state;
    const { scoreOverTime, activeUsersOverTime, lastExportedAt } = this.props;
    const multiplier = CHART_MULTIPLIERS[chartType];
    const data = chartType === 'active_users' ? activeUsersOverTime : scoreOverTime;
    const sortedData = sortBy(data, datum => -datum.days_ago);
    const labelX = DATA_X[chartType];
    const chartData = sortedData.map(datum => {
      const graphData = datum[chartType];

      return {
        [labelX]: round(graphData * multiplier),
        [DATA_Y]: moment(lastExportedAt).subtract(datum.days_ago, 'days').format(DATE_FORMAT)
      };
    });

    return chartData;
  }

  _handleChange = ({ target: { value } }) => {
    this.setState({ chartType: value });
  };

  render () {
    const { chartType } = this.state;
    const chartData = this._getChartData();

    return (
      <div>
        <select
          className={chartStyles.select}
          onChange={this._handleChange}
          value={chartType}
        >
          {OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart
            data={chartData}
            margin={{ top: 5, right: 50, left: 20, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              axisLine={false}
            />
            <XAxis
              dataKey={DATA_Y}
              tick={<XAxisTick />}
              axisLine={false}
              tickLine={false}
              tickSize={15}
            />
            <YAxis
              dataKey={DATA_X[chartType]}
              tick={<YAxisTick />}
              axisLine={false}
              tickLine={false}
              tickSize={25}
              domain={RANGE}
            />
            <Tooltip />
            <Line
              type="monotone"
              dataKey={DATA_X[chartType]}
              strokeWidth={3}
              stroke="#65cca3"
              dot={false}
              animationDuration={500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }
}

export default OverTime;
