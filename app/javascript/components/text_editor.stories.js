import Component from './text_editor';
import React from 'react';
import { boolean, text } from '@storybook/addon-knobs';

export const TextEditor = () => (
  <Component
    dataOptions={[{ key: 0, label: 'name' }]}
    hasData={boolean('Has data', true)}
    placeholder={text('Placeholder', 'Email Title')}
  />
);

export default {
  title: 'System|Organisms|TextEditor',
};
