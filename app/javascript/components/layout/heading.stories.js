import Component from './heading';
import React from 'react';
import { select, text } from '@storybook/addon-knobs';

export const Heading = () => (
  <Component size={select('Size', ['medium', 'large'], 'medium')}>
    {text('Text', 'Heading')}
  </Component>
);

export default {
  title: 'System|Molecules|Heading'
};
