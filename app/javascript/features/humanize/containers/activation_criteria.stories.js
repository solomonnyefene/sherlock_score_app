import Component from './activation_criteria';
import React from 'react';

const mockData = {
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
};

export const ActivationCriteriaHumanize = () => {
  return <Component value={mockData} />;
};

export default {
  title: 'System|Molecules|ActivationCriteriaHumanize'
};
