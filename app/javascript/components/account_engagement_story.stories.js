import React from 'react';
import { number, select } from '@storybook/addon-knobs';
import { AccountEngagementStory as Component } from './account_engagement_story';

export const AccountEngagementStory = () => (
  <Component
    score={number('Engagement Score', 50)}
    tenure={select('Tenure State', ['new', 'young', 'mature'], 'young')}
  />
);

export default {
  title: 'System|Molecules|AccountEngagementStory'
};
