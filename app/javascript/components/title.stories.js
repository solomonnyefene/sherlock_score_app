import Component from './title';
import React from 'react';
import { text } from '@storybook/addon-knobs';

export const Title = () => <Component>{text('Text', 'Title')}</Component>;

export default {
  title: 'System|Atoms|Title'
};
