import Component from './collapse';
import React from 'react';
import { boolean, text } from '@storybook/addon-knobs';

export const Collapse = () => {
  const opened = boolean('Open', false);
  const title = text('Title', 'Filters');

  return (
    <Component opened={opened} title={title}>
      I'm a storybook test!
    </Component>
  );
};

export default {
  title: 'System|Molecules|Collapse'
};
