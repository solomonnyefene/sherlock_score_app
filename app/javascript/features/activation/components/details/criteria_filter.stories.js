import React from 'react';
import { CriteriaFilter as Component } from './criteria_filter';
import { select } from '@storybook/addon-knobs';

const data = [];
const scope = select('Scope', ['account', 'user'], 'user');

const steps = [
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
  <Component data={data} scope={scope} steps={steps} />
);

export default {
  title: 'System|Molecules|CriteriaFilter'
};
