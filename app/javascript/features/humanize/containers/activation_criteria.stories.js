import Component from './activation_criteria';
import React from 'react';
import { number, select } from '@storybook/addon-knobs';

const label = 'Criteria';
const options = {
  ['Invited teammate']: 'invited teammate',
  ['Connected data']: 'connected data',
  ['Saved score']: 'saved score',
  ['Viewed account details']: 'viewed account details',
};
const defaultValue = 'invited teammate';

export const ActivationCriteriaHumanize = () => {
  const frequencyValue = number('Frequency Value', 1)
  const criteria = select(label, options, defaultValue);

  const mockData = {
    criteria,
    frequencyOccurrence: 'more_than',
    frequencyValue,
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
  
  return <Component value={mockData} />;
};

export default {
  title: 'System|Molecules|ActivationCriteriaHumanize'
};
