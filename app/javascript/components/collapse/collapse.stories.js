
import Component from './collapse';
import React from 'react';
import { text } from '@storybook/addon-knobs';

export const Collapse = () => {
  const title = text('Title', 'Filters');

  return (
  <Component title={title}>
    I'm a storybook test!
  </Component>
)}

export default {
  title: 'System|Organisms|Collapse'
};
