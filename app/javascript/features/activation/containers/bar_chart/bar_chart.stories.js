import Component from './bar_chart';
import React from 'react';

const criteria = [
  { id: 1, percentage: 0, value: 122 },
  { id: 2, percentage: 20, value: 40 },
  { id: 3, percentage: 40, value: 100 },
  { id: 4, percentage: 60, value: 83 },
  { id: 5, percentage: 80, value: 66 },
  { id: 5, percentage: 100, value: 20 }
];

export const BarChart = () => (
  <div style={{ width: '800px', height: '400px' }}>
    <Component criteria={criteria} />
  </div>
);

export default {
  title: 'System|Molecules|BarChart'
};
