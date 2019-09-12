import Component from './card';
import React from 'react';
import { text } from '@storybook/addon-knobs';

const mockData = {
  percentage: '75%',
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
          suffix: '',
        }
      }
    },
  },
}

export const Card = props => {
  return <Component data={mockData}/>;
}

export default {
  title: 'System|Card'
};
