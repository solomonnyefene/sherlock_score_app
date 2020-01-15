import React from 'react';
import { Badges as Component } from './badges';
import { text } from '@storybook/addon-knobs';

export const Badges = props => (
  <Component
    data={[{ text: text('Title', 'Title'), type: text('Type', 'active') }]}
  />
);

export default {
  title: 'System|Atoms|Badges'
};
