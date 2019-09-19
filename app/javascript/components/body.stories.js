import Component from './body';
import React from 'react';
import { boolean, text } from '@storybook/addon-knobs';

export const Body = props => {
  return (
    <Component
      strong={boolean('Strong', false)}
      underlined={boolean('Underlined', false)}
    >
      {text('Text', 'This is body text.')}
    </Component>
  );
};

export default {
  title: 'System|Atoms'
};
