import React from 'react';

import Component from './activation_filter';
import Humanize from 'features/humanize/components/activation_criteria';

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

const title = <Humanize value={mockData} />

export const ActivationFilter = () => (
  <Component
    title={title}
  />
);

export default {
  title: 'System|Molecules|ActivationFilter'
};
