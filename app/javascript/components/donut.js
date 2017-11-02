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

const Donut = ({percent}) => (
  <PieChart width={250} height={250} style={{margin:'auto'}}>
    <Pie data={pieData(percent)} dataKey="value" cx="50%" cy="50%" startAngle={-270} animationDuration={300} innerRadius={70} outerRadius={90} />
    {percent !== null ?
      <text x={125} y={125} style={{fontSize:'50px', fontWeight:'bold'}} fill="#4e566b" textAnchor='middle'  dominantBaseline="central">
        {percent}
      </text>
    :
      <rect x={125} y={125} width={80} height={20} style={{transform:'translate(-50%,-50%)'}} fill='#dfdfdf' />
    }
  </PieChart>
)

export default Donut;
export { pieData }
