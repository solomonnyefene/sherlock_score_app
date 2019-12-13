import React from 'react';
import { text, boolean } from '@storybook/addon-knobs';
import Component from './text_editor';

export const mockOptions = [
  {
    key: 0,
    label: 'User name'
  },
  {
    key: 1,
    label: 'Incomplete activation tasks'
  }
];

export const TextEditor = () => (
  <Component
    placeholder={text('Placeholder', 'Email Title')}
    hasData={boolean('Has data', true)}
    dataOptions={mockOptions}
  />
);

export default {
  title: 'System|Organisms|TextEditor'
};
