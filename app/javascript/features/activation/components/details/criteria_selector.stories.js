import Component from './criteria_selector';
import React from 'react';

const criteria = [
  { id: 1, percentage: 0 },
  { id: 2, percentage: 20 },
  { id: 3, percentage: 40 },
  { id: 4, percentage: 60 },
  { id: 5, percentage: 80 },
  { id: 6, percentage: 100 }
];

export const CriteriaSelector = () => (
  <Component
    criteria={criteria}
    onClickCriteria={selected => console.log(selected)}
  />
);

export default {
  title: 'System|Molecules|CriteriaSelector'
};
