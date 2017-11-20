import React from 'react';
import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Line } from 'recharts';
import styles from './line.scss';

import Faker from 'faker';

const lineData = [];

let score = 20;
for (let i=0;i<31;i++){
  score += Faker.random.number({
    'min': -7,
    'max': 10
  });

  if(score<1){ score=1; }
  if(score>99){ score=99; }

  let point = { 'Avg score': score };
  point.date = `Jan ${i+1}`;

  lineData.push(point);
}

const XAxisTick = ({ x, y, stroke, payload }) => {
  if(payload.index % 3 != 0){
    return false;
  }

  return (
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

const Chart = ({percent, radius=125, strokeWidth=20, showNum=true, fillColor=null, textColor='#4e566b', topLabel=null, bottomLabel=null, ...props}) => (
  <ResponsiveContainer width="100%" height={250}>
    <LineChart data={lineData}
      margin={{ top: 5, right: 50, left: 20, bottom: 5 }}
    >
      <CartesianGrid strokeDasharray="3 3" vertical={false} axisLine={false} />
      <XAxis dataKey="date" tick={<XAxisTick />} axisLine={false} tickLine={false} tickSize={15} />
      <YAxis dataKey="Avg score" tick={<YAxisTick />} domain={[0, 100]} axisLine={false} tickLine={false} tickSize={25} />
      <Tooltip />
      <Line type="monotone" dataKey="Avg score" strokeWidth={3} stroke="#65cca3" dot={false} />
    </LineChart>
  </ResponsiveContainer>
)

export default Chart;
