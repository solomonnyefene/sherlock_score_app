import Component from './email_preview';
import React from 'react';
import { boolean } from '@storybook/addon-knobs';

export const EmailPreview = () => (
  <Component progress={boolean('Done', true)} />
);

export default {
  title: 'System|Molecules|EmailPreview'
};
