import React from 'react';
import { number, select } from '@storybook/addon-knobs';
import { AccountEngagementStory as Component } from './account_engagement_story';

export const AccountEngagementStory = () => (
  <Component
    activeUserChange={number('Active User Change', 20)}
    score={number('Engagement Score', 0.5)}
    scoreTrendSlope30d={number('30 day trend', 0.2)}
    scoreTrendSlope7d={number('7 day trend', 0.5)}
    tenure={select('Tenure State', [null, 'new', 'young', 'mature'], 'young')}
  />
);

export default {
  title: 'System|Molecules|AccountEngagementStory'
};
