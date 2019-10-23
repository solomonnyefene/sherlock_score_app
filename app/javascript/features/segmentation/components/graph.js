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

const renderActiveShape = props => {
  const {
    cx,
    cy,
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    fill
  } = props;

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
