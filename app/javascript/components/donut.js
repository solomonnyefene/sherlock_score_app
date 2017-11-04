import React from 'react';
import { PieChart, Pie, Label } from 'recharts';

const pieData = percent => {
  let color = '#3ecca3';
  let fill = percent;
  if (percent < 80){ color='#4b90e2' }
  if (percent < 60){ color='#f0e43f' }
  if (percent < 40){ color='#f4a117' }
  if (percent < 20){ color='#bc2230' }
  if (percent === null){
    color='#dfdfdf';
    fill=80;
  }

  return [
    { name: 'Space', value: 100-fill, v: 0, fill:'#f4f4f4' },
    { name: 'Fill', value: fill, v: 0, fill:color }
  ];
};

const renderDash = ({ showNum, radius, strokeWidth }) => {
  if (showNum === false){
    return false;
  }

  return (
    <rect x={radius} y={radius} width={radius} height={strokeWidth} style={{transform:'translate(-50%,-50%)'}} fill='#dfdfdf' />
  );
};

const Donut = ({percent, radius=125, strokeWidth=20, showNum=true, ...props}) => (
  <PieChart width={radius*2} height={radius*2} {...props}>
    <Pie data={pieData(percent)} dataKey="value" cx="50%" cy="50%" startAngle={-270} animationDuration={300} innerRadius={radius-strokeWidth} outerRadius={radius} />
    {percent !== null ?
      <text x={radius} y={radius} style={{fontSize:'50px', fontWeight:'bold'}} fill="#4e566b" textAnchor='middle'  dominantBaseline="central">
        {percent}
      </text>
    :
      renderDash({ showNum, radius, strokeWidth })
    }
  </PieChart>
)

export default Donut;
export { pieData }
