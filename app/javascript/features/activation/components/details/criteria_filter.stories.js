import React from 'react';
import Component from './criteria_filter';

const criteria = [
  {
    criteria: 'invited teammate',
    frequencyOccurrence: 'more_than',
    frequencyValue: 1,
    period: {
      isEver: true,
      definition: {
        unit: '',
        units: '',
        label: 'ever',
        suffix: ''
      }
    }
  },
  {
    criteria: 'invited teammate',
    frequencyOccurrence: 'more_than',
    frequencyValue: 1,
    period: {
      isEver: true,
      definition: {
        unit: '',
        units: '',
        label: 'ever',
        suffix: ''
      }
    }
  }
];

export const CriteriaFilter = () => (
  <Component
    criteria={criteria}
  />
);

export default {
  title: 'System|Molecules|CriteriaFilter'
};
