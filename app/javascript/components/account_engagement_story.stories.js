import React from 'react';
import { array, number, select, text } from '@storybook/addon-knobs';
import { AccountEngagementStory as Component } from './account_engagement_story';

export const AccountEngagementStory = () => (
  <Component
    accountName={text('Account Name', 'Google')}
    activeUserIncrease={number('Active User Increase', 20)}
    activeUsersList={array('Active Users List', ['Larry Page', 'Sergey Brin'])}
    adoptionRateAllTime={number('Adoption Rate - All time', 0.2)}
    adoptionRateRecent={number('Adoption Rate - Recent', 0.2)}
    engagedUserFeatures={array(' Newly Engaged User Features', [
      'connected to segment',
      'segment saved'
    ])}
    disengagedUserFeatures={array(' Newly Disengaged User Features', [
      'connected to segment',
      'segment saved'
    ])}
    eventsNotTriggered={array('Events not triggered', [
      'connected to segment',
      'segment saved'
    ])}
    mostEngagedUserName={text('Most Engaged User', 'Derek Skaletsky')}
    mostEngagingEventsNotUsed={array('Most Engaging Events Not Used', [
      'slack_alert_created',
      'Pressing a button'
    ])}
    mostEngagingEventsUsed={array('Most Engaging Events Used', [
      'Score viewed',
      'Account viewed'
    ])}
    newlyActiveUsers={array('Newly Active Users', ['Mekkie', 'Madeline'])}
    newlyInactiveUsers={array('Newly Inactive Users', [
      'Mark Zuckerberg',
      'Andrew McCollum'
    ])}
    recentlyDisengagedUsers={array('Recently Disengaged Users', [
      'Angela',
      'Brian'
    ])}
    recentlyEngagedEvents={array('Recently Engaged Events', [
      'pageview',
      'login'
    ])}
    recentlyEngagedUsers={array('Recently Engaged Users', [
      'André La Rocca',
      'Henrique Sá'
    ])}
    score={number('Engagement Score', 0.5)}
    scoreChange30d={number('Score change - 30 days', 0.5)}
    scoreChange7d={number('Score change - 7 days', 0.5)}
    scoreLookback={number('Engagement Period', 7)}
    tenure={select(
      'Tenure State',
      ['brandNew', 'new', 'young', 'mature', 'undefined'],
      'young'
    )}
  />
);

export default {
  title: 'System|Molecules|AccountEngagementStory'
};
