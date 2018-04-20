import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Line } from 'recharts';
import { sortBy } from 'underscore';
import styles from 'components/charts/line.scss';
import chartStyles from './score_over_time.scss';
import moment from 'moment';
import { round } from 'util/format';

const DATE_FORMAT = 'll';
const DATA_X = {
  avg_score: 'Avg Score',
  total_score: 'Total Score',
  active_users: 'Active Users',
};
const DATA_Y = 'Date';
const CHART_MULTIPLIERS = {
  'avg_score': 100,
  'total_score': 100,
  'active_users': 1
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

class ScoreOverTime extends Component {
  static propTypes = {
    overTime: PropTypes.array.isRequired,
    activeUsers: PropTypes.array.isRequired,
    lastExport: PropTypes.string.isRequired
  };

  state = {
    chartType: 'total_score'
  };

  getChartData (type, multiplier) {
    const { overTime, activeUsers, lastExport } = this.props;
    const data = type === 'active_users' ? activeUsers : overTime
    const sortedData = sortBy(data, ({ days_ago }) => -days_ago);
    const labelX = DATA_X[type]
    const chartData = sortedData.map(({ [type]: graphData, days_ago }) => ({
      [labelX]: round(graphData * multiplier),
      [DATA_Y]: moment(lastExport).subtract(days_ago, 'days').format(DATE_FORMAT)
    }));

    return chartData;
  }

  render () {
    const { chartType } = this.state;

    const multiplier = CHART_MULTIPLIERS[chartType];
    const chartData = this.getChartData(chartType, multiplier);

    return (
      <div>
        <h3>
          <select
            className={chartStyles.select}
            onChange={event => this.setState({ chartType: event.target.value })}
            value={chartType}
          >
            <option value="total_score">Total Score Over Time</option>
            <option value="avg_score">Average Score Over Time</option>
            <option value="active_users">Active Users Over Time</option>
          </select>
        </h3>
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

export default ScoreOverTime;
