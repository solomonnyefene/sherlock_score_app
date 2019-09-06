import Component from './subheading';
import React from 'react';
import { text } from '@storybook/addon-knobs';

export const Subheading = () => (
  <Component>
    {text('Text', 'Subheading: A heading subordinate to a main headline.')}
  </Component>
);

export default {
  title: 'System|Atoms|Subheading'
};
