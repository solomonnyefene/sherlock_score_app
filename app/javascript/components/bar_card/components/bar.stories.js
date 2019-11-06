import Component from './bar';
import React from 'react';
import { text } from '@storybook/addon-knobs';

export const Bar = () => <Component width={text('Percentage', '75%')} />;

export default {
  title: 'System|Atoms|Bar'
};
