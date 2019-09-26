import React from 'react';
import { PieChart, Pie } from 'recharts';

import styles from './donut.module.scss';
import theme from '../lib/ui_common/score_theme.module.scss';

const pieData = ({ percent, text, fillColor = null }) => {
  let color = theme.percent100;
  let fill = percent;
  if (percent < 80) {
    color = theme.percent80;
  }
  if (percent < 60) {
    color = theme.percent60;
  }
  if (percent < 40) {
    color = theme.percent40;
  }
  if (percent < 20) {
    color = theme.percent20;
  }
  if (percent === null) {
    color = theme.percent0;
    fill = 80;
  }
  if (fillColor) {
    color = fillColor;
  }

  return [
    { name: 'Space', value: 100 - fill, v: 0, fill: theme.transparent },
    { name: 'Fill', value: fill, v: 0, fill: color }
  ];
};

const renderNum = ({
  percent,
  text,
  showNum,
  radius,
  strokeWidth,
  textColor,
  y
}) => {
  y = y || radius;

  if (showNum === false) {
    return false;
  }

  if (percent === null) {
    return (
      <rect
        x={radius}
        y={y}
        width={radius}
        height={strokeWidth}
        style={{ transform: 'translate(-50%,-50%)' }}
        fill={theme.contrastBackground}
      />
    );
  }

  return (
    <text
      x={radius}
      y={y}
      style={{ fontSize: `${radius * 0.45}px`, fontWeight: 'bold' }}
      fill={textColor}
      textAnchor="middle"
      dominantBaseline="central"
    >
      {text || percent}
    </text>
  );
};

const renderTopLabel = ({ radius, topLabel, textColor }) => {
  return (
    <text
      x={radius}
      y={radius * 0.6}
      style={{ fontSize: `${radius * 0.15}px`, fontWeight: 'bold' }}
      fill={textColor}
      textAnchor="middle"
      dominantBaseline="central"
    >
      {topLabel}
    </text>
  );
};

const renderBottomLabel = ({ radius, bottomLabel, textColor, y }) => {
  y = y || radius * 1.4;

  return (
    <text
      x={radius}
      y={y}
      style={{ fontSize: `${radius * 0.15}px` }}
      fill={textColor}
      textAnchor="middle"
      dominantBaseline="central"
    >
      {bottomLabel}
    </text>
  );
};

const Donut = ({
  percent,
  text,
  radius = 125,
  padding = 0,
  strokeWidth = 20,
  showNum = true,
  fillColor = null,
  textColor = theme.blueSherlock,
  topLabel = null,
  bottomLabel = null,
  topTextColor = null,
  bottomTextColor = null,
  ...props
}) => {
  const pie =
    percent === null ? (
      ''
    ) : (
      <Pie
        data={pieData({ percent, fillColor })}
        dataKey="value"
        cx="50%"
        cy="50%"
        startAngle={-270}
        animationDuration={300}
        innerRadius={radius - strokeWidth}
        outerRadius={radius}
      />
    );

  const size = radius * 2 + padding;

  if (!topLabel && bottomLabel) {
    const numY = radius * 0.85;
    const bottomY = radius * 1.2;

    return (
      <PieChart width={size} height={size} {...props}>
        {pie}
        {renderNum({
          percent,
          text,
          showNum,
          radius,
          strokeWidth,
          textColor,
          y: numY
        })}
        {renderBottomLabel({
          radius,
          bottomLabel,
          textColor: bottomTextColor || textColor,
          y: bottomY
        })}
      </PieChart>
    );
  }

  return (
    <PieChart width={size} height={size} {...props}>
      {pie}
      {renderNum({ percent, text, showNum, radius, strokeWidth, textColor })}
      {topLabel !== null &&
        renderTopLabel({
          radius,
          topLabel,
          textColor: topTextColor || textColor
        })}
      {bottomLabel !== null &&
        renderBottomLabel({
          radius,
          bottomLabel,
          textColor: bottomTextColor || textColor
        })}
    </PieChart>
  );
};

export default Donut;
export { pieData };
