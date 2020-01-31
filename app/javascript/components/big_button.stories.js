import Component from './big_button';
import React from 'react';
import { boolean, text } from '@storybook/addon-knobs';

export const BigButton = props => {
  return (
    <Component
      description={text('Description', 'This describes the action')}
      disabled={boolean('Disabled', false)}
      title={text('Title', 'Action Name')}
    />
  );
};

export default {
  title: 'System|Molecules|BigButton'
};
