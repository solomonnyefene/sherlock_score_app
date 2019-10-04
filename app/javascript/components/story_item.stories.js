import React from 'react';
import { StoryItem as Component } from './story_item';
import { text } from '@storybook/addon-knobs';

export const StoryItem = () => (
  <ul>
    <Component>{text('This is a story item.')}</Component>
  </ul>
);

export default {
  title: 'System|Atoms|StoryItem'
};
