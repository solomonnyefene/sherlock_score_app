import Component from './avatar';
import React from 'react';
import { number, text } from '@storybook/addon-knobs';

export const Avatar = props => (
  <Component
    email={text('Email', 'derek@sherlockscore.com')}
    size={number('Size', 35)}
  />
);

export default {
  title: 'System|Molecules|Avatar'
};
