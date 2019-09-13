import Component from './bar';
import React from 'react';
import { number } from '@storybook/addon-knobs';

export const Bar = () => {
  const percentage = number('Percentage', 75);
  const mockData = `${percentage}%`

  return <Component width={mockData}/>;
}

export default {
  title: 'System|Molecules|Bar'
};
