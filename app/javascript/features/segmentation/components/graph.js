import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import styles from './graph.module.scss';
import filter from 'lodash/filter';

export const colors = filter(styles, (hex, name) => name.startsWith('graph'));
export const colorOthers = styles.others;

export default ({ data }) => {
  const [selectedCell, selectCell] = useState(null)

  const getFillOpacity = value => {
    console.log('AAA', value, selectedCell, selectedCell && selectedCell !== name)
    return selectedCell && selectedCell !== value ? 0.4 : 1
  }

  const setSelectedCell = value => {
    selectCell(value === selectedCell ? null : value)
  }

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
            onClick={({ name }) => setSelectedCell(name)}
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
