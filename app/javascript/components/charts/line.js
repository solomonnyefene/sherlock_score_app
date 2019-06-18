import React from 'react';
import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Line } from 'recharts';

import styles from './line.scss';
import theme from '../../lib/ui_common/score_theme.scss';

const XAxisTick = ({ x, y, stroke, payload, hideDate }) => {
  return hideDate ? null : (
    <g transform={`translate(${x},${y})`}>
      <text className={styles.label} x={0} y={0} dy={16} textAnchor="middle">{payload.value}</text>
    </g>
  );
}

const YAxisTick = ({ x, y, stroke, payload }) => {
  return (
    <g transform={`translate(${x},${y})`}>
      <text className={styles.label} x={0} y={0} dy={4} textAnchor="middle">{payload.value}</text>
    </g>
  );
}

const Chart = ({
  data,
  percent,
  radius = 125,
  strokeWidth = 20,
  showNum = true, 
  fillColor = null,
  textColor = theme.blueSherlock,
  topLabel = null,
  bottomLabel = null,
  height = 250,
  hideDate = false,
  lineStroke = theme.carribbeanGreen,
  animationDuration = 1500,
  domain = [0, 100],
  yDataKey = 'score',
  ...props
}) => (
  <ResponsiveContainer width="100%" height={height}>
    <LineChart
      data={data}
      margin={{ top: 5, right: 50, left: 20, bottom: 5 }}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} axisLine={false} />
      <XAxis
        dataKey="date"
        tick={<XAxisTick hideDate={hideDate} />}
        axisLine={false}
        tickLine={false}
        tickSize={15}
      />
      <YAxis
        dataKey={yDataKey}
        tick={<YAxisTick />}
        domain={domain}
        axisLine={false}
        tickLine={false}
        tickSize={25}
      />
      <Tooltip />
      <Line
        type="monotone"
        dataKey={yDataKey}
        strokeWidth={3}
        stroke={lineStroke}
        dot={false}
        animationDuration={animationDuration}
      />
    </LineChart>
  </ResponsiveContainer>
)

export default Chart;
