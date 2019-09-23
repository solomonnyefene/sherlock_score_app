import Component from './metrics';
import React from 'react';

const mockData = {
  totalAccounts: 387,
  averageActivation: '35.3%',
  barData: [
    { id: 1, percentage: 0, value: 122 },
    { id: 2, percentage: 20, value: 40 },
    { id: 3, percentage: 40, value: 100 },
    { id: 4, percentage: 60, value: 83 },
    { id: 5, percentage: 80, value: 66 },
    { id: 5, percentage: 100, value: 20 }
  ]
};

export const MetricsContainer = () => (
  <div style={{ width: '80%', height: '800px', padding: '1em' }}>
    <Component data={mockData} />
  </div>
);

export default {
  title: 'System|Organisms|MetricsContainer'
};
