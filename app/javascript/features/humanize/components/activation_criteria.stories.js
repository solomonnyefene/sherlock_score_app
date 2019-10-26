import Component from './activation_criteria';
import React from 'react';
import { number, select, text } from '@storybook/addon-knobs';
import { FREQUENCIES } from '../../filters/constants/frequencies';

export const HumanizeActivationCriteria = () => {
  const criteria = text('Event name', 'invited teammate');
  const frequencyValue = number('Frequency Value', 1);
  const occurrences = FREQUENCIES.map(frequency => frequency.value);
  const frequencyOccurrence = select(
    'Frequency Occurrence',
    occurrences,
    'more_than'
  );

  const filter = {
    criteria,
    frequencyOccurrence,
    frequencyValue,
    period: {
      definition: {
        unit: '',
        units: '',
        label: 'ever',
        suffix: ''
      },
      isEver: true
    }
  };

  return <Component value={filter} />;
};

export default {
  title: 'System|Molecules|HumanizeActivationCriteria'
};
