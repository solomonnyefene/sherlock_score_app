import Component from './dialog';
import React from 'react';
import { text } from '@storybook/addon-knobs';

export const BarChart = () => (
  <div>
    <Component
      email={text('User email to be deleted') || ''}
      onConfirm={() => {}}
      onClose={() => {}}
    />
  </div>
);

export default {
  title: 'System|Molecules|Dialog'
};
