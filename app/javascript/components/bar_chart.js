import React from 'react';
import { BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar, ResponsiveContainer } from 'recharts';
import style from './bar_chart.scss';

const barData = data => {
  if (data === null) {
    return [
      { name: 'Highly engaged', v: 180, fill:'#e4e4e4' },
      { name: 'Engaged', v: 370, fill:'#e4e4e4' },
      { name: 'Passive', v: 170, fill:'#e4e4e4' },
      { name: 'Unengaged', v: 50, fill:'#e4e4e4' },
      { name: 'In danger', v: 210, fill:'#e4e4e4' }
    ];
  }
};

const Chart = ({data}) => (
  <ResponsiveContainer minWidth={400} minHeight={300} width="95%" height="70%">
    <BarChart data={barData(data)}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} />
      <XAxis dataKey="name" padding={{ top: 20 }} axisLine={{ stroke: '#e4e4e4' }} tickLine={false} tick={{ fill: '#626262', fontSize: '13px', fontWeight: 'bold' }} />
      <YAxis axisLine={false} tickLine={false} domain={[0, 400]} tick={{ fill: '#d3d3d3', strokeWidth: 0, fontSize: '12px' }} />
      <Bar dataKey="v" />
    </BarChart>
  </ResponsiveContainer>
)

export default Chart;
