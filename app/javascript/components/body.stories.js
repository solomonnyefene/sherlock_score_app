import Component from './body';
import React from 'react';
import { text } from '@storybook/addon-knobs';

export const Body = props => {
  return <Component>{text('Text', 'This is body text.')}</Component>;
}

export default {
  title: 'System|Atoms'
};
