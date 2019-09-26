import React from 'react';
import {
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  ResponsiveContainer
} from 'recharts';
import style from './bar_chart.module.scss';

const Chart = ({ data, onClick, ...otherProps }) => (
  <ResponsiveContainer minWidth={400} minHeight={300} width="95%" height={400}>
    <BarChart data={data} stackOffset="expand" onClick={onClick}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} />
      <XAxis
        dataKey="name"
        padding={{ top: 20 }}
        axisLine={{ stroke: '#e4e4e4' }}
        tickLine={false}
        tick={{ fill: '#626262', fontSize: '13px', fontWeight: 'bold' }}
      />
      <YAxis
        {...otherProps}
        axisLine={false}
        tickLine={false}
        tick={{ fill: '#d3d3d3', strokeWidth: 0, fontSize: '12px' }}
        dataKey="value"
      />
      <Bar dataKey="value" />
    </BarChart>
  </ResponsiveContainer>
);

export default Chart;
