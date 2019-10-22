import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Sector,
  ResponsiveContainer,
  Tooltip
} from 'recharts';
import styles from './graph.module.scss';
import filter from 'lodash/filter';
import findIndex from 'lodash/findIndex';

export const colors = filter(styles, (hex, name) => name.startsWith('graph'));
export const colorOthers = styles.others;
const RADIAN = Math.PI / 180;

const renderActiveShape = props => {
  const {
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    fill
  } = props;

  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + 10) * cos;
  const sy = cy + (outerRadius + 10) * sin;
  const mx = cx + (outerRadius + 30) * cos;
  const my = cy + (outerRadius + 30) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * 22;
  const ey = my;

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 6}
        outerRadius={outerRadius + 10}
        fill={fill}
      />
      <path
        d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`}
        stroke={fill}
        fill="none"
      />
    </g>
  );
};

export default ({ data, view, onSelectView }) => {
  const getFillOpacity = value => {
    return view && view.value !== value ? 0.4 : 1;
  };

  const getActiveIndex = () => {
    return view ? findIndex(data, { id: view.id }) : null;
  };

  return (
    <ResponsiveContainer
      minWidth={400}
      minHeight={300}
      width="50%"
      height={350}
    >
      <PieChart>
        <Tooltip />
        <Pie
          data={data}
          dataKey="occurrence"
          nameKey="value"
          innerRadius={70}
          outerRadius={140}
          activeIndex={getActiveIndex()}
          activeShape={renderActiveShape}
          onClick={({ id, name, fill }) =>
            onSelectView({ id, fill, value: name })
          }
        >
          {data.map((entry, index) => (
            <Cell
              key={entry.id}
              fill={entry.others ? styles.others : colors[index]}
              fillOpacity={getFillOpacity(entry.value)}
            />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );
};
