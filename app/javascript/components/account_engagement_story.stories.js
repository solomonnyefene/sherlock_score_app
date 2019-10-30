import React from 'react';
import { array, number, select, text } from '@storybook/addon-knobs';
import { AccountEngagementStory as Component } from './account_engagement_story';

export const AccountEngagementStory = () => (
  <Component
    activeUserIncrease={number('Active User Increase', 20)}
    activeUsersList={array('Active Users List', ['Larry Page', 'Sergey Brin'])}
    disengagedUserFeatures={array(' Newly Disengaged User Features', [
      'connected to segment',
      'segment saved'
    ])}
    engagedUserFeatures={array('Newly Engaged User Features', [
      'connected to segment',
      'segment saved'
    ])}
    inactiveUsersList={array('Inactive Users List', [
      'Mark Zuckerberg',
      'Andrew McCollum'
    ])}
    mostEngagedUserName={text('Most Engaged User', 'Derek Skaletsky')}
    recentlyDisengagedUsers={array('Recently Disengaged Users', [
      'Mark Zuckerberg',
      'Andrew McCollum'
    ])}
    recentlyEngagedEvents={array('Recently Engaged Events', [
      'pageview',
      'login'
    ])}
    recentlyEngagedUsers={array('Newly Engaged Users', [
      'André La Rocca',
      'Henrique Sá'
    ])}
    score={number('Engagement Score', 0.5)}
    scoreLookback={number('Engagement Period', 7)}
    scoreTrendSlope30d={number('30 day trend', 0.2)}
    scoreTrendSlope7d={number('7 day trend', 0.5)}
    tenure={select(
      'Tenure State',
      ['new', 'young', 'mature', 'undefined'],
      'young'
    )}
    adoptionRateRecent={number('Adoption Rate - Recent', 0.2)}
    adoptionRateAllTime={number('Adoption Rate - All time', 0.2)}
    eventsNotTriggered={array('Events not triggered', [
      'connected to segment',
      'segment saved'
    ])}
  />
);

export default {
  title: 'System|Molecules|AccountEngagementStory'
};
