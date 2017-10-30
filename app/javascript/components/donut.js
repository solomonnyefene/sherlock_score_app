import React from 'react';
import { PieChart, Pie, Label } from 'recharts';

const pieData = percent => {
  return [
    { name: 'Group A', value: 100-percent, v: 0, fill:'#f4f4f4' },
    { name: 'Group B', value: percent, v: 0, fill:'#3ecca3' }
  ];
};

const Header = ({percent}) => (
  <PieChart width={250} height={250} style={{margin:'50px auto'}}>
    <Pie data={pieData(percent)} dataKey="value" cx="50%" cy="50%" startAngle={-270} animationDuration={300} innerRadius={60} outerRadius={80} />
    <text x={125} y={125} style={{fontSize:'50px', fontWeight:'bold'}} fill="#4e566b" textAnchor='middle'  dominantBaseline="central">
      {percent}
    </text>
  </PieChart>
)

export default Header;
