import Component from './big_button';
import React from 'react';
import { select, text } from '@storybook/addon-knobs';

export const BigButton = props => {
  return (
    <Component
      description={text('Description', 'This describes the action')}
      badge={select('Badge', ['none', 'coming-soon', 'premium'])}
      title={text('Title', 'Action Name')}
    />
  );
};

export default {
  title: 'System|Molecules|BigButton'
};
