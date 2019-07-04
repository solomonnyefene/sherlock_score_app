import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Line } from 'recharts';
import { sortBy } from 'underscore';
import { round } from 'util/format';
import Select from 'components/km_select';
import moment from 'moment';
import classNames from 'classnames';
import lineStyles from 'components/charts/line.module.scss';
import styles from './counts_over_time.module.scss';

const DATE_FORMAT = 'll';
const DATA_X = 'Count';
const DATA_Y = 'Date';

const OPTIONS = [
  { name: 'Total users', key: 'peopleOverTime' },
  { name: 'Total events', key: 'occurrencesOverTime' }
];

const XAxisTick = ({ x, y, stroke, payload }) => {
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        className={lineStyles.label}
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
        className={lineStyles.label}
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

class CountsOverTime extends Component {
  state = {
    selectedDataset: 'peopleOverTime'
  };

  static propTypes = {
    occurrencesOverTime: PropTypes.array.isRequired,
    peopleOverTime: PropTypes.array.isRequired,
    lastExport: PropTypes.string.isRequired
  };

  _onChange ({ key }) {
    this.setState({ selectedDataset: key });
  }

  render () {
    const { lastExport } = this.props;
    const { selectedDataset } = this.state;
    const dataset = this.props[selectedDataset];
    const sortedData = sortBy(dataset, ({ weeks_ago }) => -weeks_ago);
    const chartData = sortedData.map(({ count, weeks_ago }) => ({
      [DATA_X]: round(count),
      [DATA_Y]: moment(lastExport).subtract(weeks_ago, 'week').format(DATE_FORMAT)
    }));

    return (
      <div className={styles.container}>
        <div className={styles.chartHeader}>
          <Select options={OPTIONS} onChange={e => this._onChange(e)} />
        </div>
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

export default CountsOverTime;
