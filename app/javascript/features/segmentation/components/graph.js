import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import styles from './graph.module.scss';
import filter from 'lodash/filter'

export const colors = filter(styles, (hex, name) => name.startsWith('graph'))
export const colorOthers = styles.others

export default ({ data }) => (
  <div>
    <ResponsiveContainer
      minWidth={400}
      minHeight={300}
      width="50%"
      height={350}
    >
      <PieChart>
        <Pie data={data} dataKey="occurrence" innerRadius={70} outerRadius={140}>
          {data.map((entry, index) => (
            <Cell
              key={entry.value}
              fill={entry.value === 'Others' ? styles.others : colors[index]}
            />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  </div>
);
