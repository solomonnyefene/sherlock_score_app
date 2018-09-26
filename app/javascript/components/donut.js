import React from 'react';
import { PieChart, Pie, Label } from 'recharts';

import styles from './donut.scss';

const pieData = ({ percent, text, fillColor=null }) => {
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
  if (fillColor){ color=fillColor }

  return [
    { name: 'Space', value: 100-fill, v: 0, fill:'rgba(0,0,0,.08)' },
    { name: 'Fill', value: fill, v: 0, fill:color }
  ];
};

const renderNum = ({ percent, text, showNum, radius, strokeWidth, textColor, y }) => {
  y = y || radius;

  if (showNum === false){
    return false;
  }
  if (percent === null){
    return (
      <rect x={radius} y={y} width={radius} height={strokeWidth} style={{transform:'translate(-50%,-50%)'}} fill='#dfdfdf' />
    );
  }

  return (
    <text x={radius} y={y} style={{fontSize:radius*.45+'px', fontWeight:'bold'}} fill={textColor} textAnchor='middle'  dominantBaseline="central">
      {text || percent}
    </text>
  );
};

const renderTopLabel = ({ radius, topLabel, textColor }) => {
  return (
    <text x={radius} y={radius*.60} style={{fontSize:radius*.15+'px', fontWeight:'bold'}} fill={textColor} textAnchor='middle'  dominantBaseline="central">
      {topLabel}
    </text>
  );
};

const renderBottomLabel = ({ radius, bottomLabel, textColor, y }) => {
  y = y || radius * 1.4;

  return (
    <text x={radius} y={y} style={{fontSize:radius*.15+'px'}} fill={textColor} textAnchor='middle'  dominantBaseline="central">
      {bottomLabel}
    </text>
  );
};

const Donut = ({
  percent,
  text,
  radius=125,
  strokeWidth=20,
  showNum=true,
  fillColor=null,
  textColor='#4e566b',
  topLabel=null,
  bottomLabel=null,
  topTextColor=null,
  bottomTextColor=null,
  ...props
}) => {
  const pie = percent === null ? "" : <Pie data={pieData({ percent, fillColor })} dataKey="value" cx="50%" cy="50%" startAngle={-270} animationDuration={300} innerRadius={radius-strokeWidth} outerRadius={radius} />

  if (!topLabel && bottomLabel) {
    const numY = radius * .85;
    const bottomY = radius * 1.2;

    return (
      <PieChart width={radius*2} height={radius*2} {...props}>
        {pie}
        {renderNum({ percent, text, showNum, radius, strokeWidth, textColor, y: numY })}
        {renderBottomLabel({ radius, bottomLabel, textColor: bottomTextColor || textColor, y: bottomY })}
      </PieChart>
    )
  }

  return (
    <PieChart width={radius*2} height={radius*2} {...props}>
      {pie}
      {renderNum({ percent, text, showNum, radius, strokeWidth, textColor })}
      {topLabel !== null && renderTopLabel({ radius, topLabel, textColor: topTextColor || textColor })}
      {bottomLabel !== null && renderBottomLabel({ radius, bottomLabel, textColor: bottomTextColor || textColor })}
    </PieChart>
  )
}

export default Donut;
export { pieData }
