import { OwnerName as Component } from './owner_name';
import React from 'react';
import { text } from '@storybook/addon-knobs';

export const OwnerName = () => <Component name={text('Name', 'Derek')} />;

export default {
  title: 'System|Molecules|OwnerName'
};
