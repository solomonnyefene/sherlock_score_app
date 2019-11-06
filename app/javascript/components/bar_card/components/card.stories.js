import Component from './card';
import React from 'react';
import { number } from '@storybook/addon-knobs';

export const BarCard = () => {
  const percentage = number('Percentage', 75);

  const mockData = {
    percentage: `${percentage}%`,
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
        },
        type: 'event'
      }
    }
  };

  return <Component data={mockData} />;
};

export default {
  title: 'System|Organisms|BarCard'
};
