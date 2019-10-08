import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import styles from './graph.module.scss';
import filter from 'lodash/filter';

export const colors = filter(styles, (hex, name) => name.startsWith('graph'));
export const colorOthers = styles.others;

export default ({ data, onSelectView }) => {
  const [cell, setCell] = useState(null);

  const getFillOpacity = value => {
    return cell && cell !== value ? 0.4 : 1;
  };

  const setSelectedCell = ({ value, fill }) => {
    const alreadySelected = value === cell;
    const view = alreadySelected ? null : { fill, value };

    setCell(alreadySelected ? null : value);
    onSelectView(view);
  };

  return (
    <div>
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
            onClick={({ name, fill }) => setSelectedCell({ value: name, fill })}
          >
            {data.map((entry, index) => (
              <Cell
                key={entry.value}
                fill={entry.others ? styles.others : colors[index]}
                fillOpacity={getFillOpacity(entry.value)}
              />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};
