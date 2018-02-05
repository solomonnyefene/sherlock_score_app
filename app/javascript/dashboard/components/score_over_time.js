import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Line } from 'recharts';
import { sortBy } from 'underscore';
import styles from 'components/charts/line.scss';
import moment from 'moment';
import { round } from 'util/format';

const DATE_FORMAT = 'll';
const DATA_X = 'Avg Score';
const DATA_Y = 'Date';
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
    lastExport: PropTypes.string.isRequired
  };

  render () {
    const { overTime, lastExport } = this.props;
    const sortedData = sortBy(overTime, ({ days_ago }) => -days_ago);
    const chartData = sortedData.map(({ avg_score, days_ago }) => ({
      [DATA_X]: round(avg_score * 100),
      [DATA_Y]: moment(lastExport).subtract(days_ago, 'days').format(DATE_FORMAT)
    }));

    return (
      <div>
        <h3>Average Score Over Time</h3>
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
              dataKey={DATA_X}
              tick={<YAxisTick />}
              axisLine={false}
              tickLine={false}
              tickSize={25}
              domain={RANGE}
            />
            <Tooltip />
            <Line
              type="monotone"
              dataKey={DATA_X}
              strokeWidth={3}
              stroke="#65cca3"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }
}

export default ScoreOverTime;
