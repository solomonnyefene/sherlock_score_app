import Component from './criteria_list';
import React from 'react';

const mockData = [
  {
    percentage: '25%',
    info: {
      type: 'activation_criteria',
      filter: {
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
    }
  },
  {
    percentage: '55%',
    info: {
      type: 'activation_criteria',
      filter: {
        criteria: 'connected data',
        frequencyOccurrence: 'at_least',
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
    }
  },
  {
    percentage: '50%',
    info: {
      type: 'activation_criteria',
      filter: {
        criteria: 'saved score',
        frequencyOccurrence: 'more_than',
        frequencyValue: 2,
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
    }
  }
];

export const CriteriaList = () => (
  <div style={{ width: '420px' }}>
    <Component data={mockData} />
  </div>
);

export default {
  title: 'System|Organisms|CriteriaList'
};
