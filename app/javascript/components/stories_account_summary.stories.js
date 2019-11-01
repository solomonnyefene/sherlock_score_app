import React from 'react';
import moment from 'moment';
import { StoriesAccountSummary as Component } from './stories_account_summary';
import { array, date, number, text } from '@storybook/addon-knobs';

export const StoriesAccountSummary = () => {
  const accountName = text('Account Name', 'Google Inc');
  const activationRate = number('Activation Rate', 0.5);
  const activeUserIncrease = number('Active User Increase', 10);
  const eventsNotTriggered = array('Events Not Triggered', [
    'connected to segment',
    'segment saved'
  ]);
  const monthsAgo = number('First Seen (months ago)', 3)
  const firstSeen = moment()
    .subtract(monthsAgo, 'months')
    .valueOf();
  const incompleteSteps = array('Incomplete Steps', [
    'connected to segment',
    'segment saved'
  ]);
  const lastSeen = date('Last Seen', new Date());
  const lastActiveUser = text('Last Active User', 'Larry Page');
  const mostEngagedUserName = text('Most Engaged User', 'Derek Skaletsky');
  const mostEngagingEventsNotUsed = array('Most Engaging Events Not Used', [
    'Viewed Account Page',
    'Created Slack alert'
  ]);
  const mostEngagingEventsUsed = array('Most Engaging Events Used', [
    'Viewed Account Page',
    'Created Slack alert'
  ]);
  const newlyActiveUsers = array('Newly Active Users', [
    'Derek',
    'felix@sherlockscore.com'
  ]);
  const newlyInactiveUsers = array('Newly Inactive Users', [
    'Professor Moriarty',
    'Irene Adler'
  ]);
  const recentlyDisengagedUsers = array('Recently Disengaged Users', [
    'Mrs Hudson',
    'Dr Watson'
  ]);
  const recentlyEngagedEvents = array('Recently Engaged Events', [
    'pageview',
    'login'
  ]);
  const recentlyEngagedUsers = array('Recently Engaged Users', [
    'André La Rocca',
    'Henrique Sá'
  ]);
  const score = number('Engagement Score', 0.5);
  const scoreLookback = number('Engagement Period', 7);
  const scoreTrendSlope30d = number('30-day score trend', 0.2);
  const scoreTrendSlope7d = number('7-day score trend', 0.2);
  const topEvents90Days = array('Top Events - 90 Days', [
    'connected to segment',
    'segment saved'
  ]);
  const topEventsAllTime = array('Top Events - All Time', [
    'connected to segment',
    'segment saved'
  ]);
  return (
    <Component
      {...{
        accountName,
        activationRate,
        activeUserIncrease,
        adoptionRateAllTime: number('Adoption Rate - All Time', 0.7),
        adoptionRateRecent: number('Adoption Rate - Recent', 0.4),
        eventsNotTriggered,
        firstSeen: monthsAgo === 0 ? undefined : firstSeen,
        incompleteSteps,
        lastActiveUser,
        lastSeen: moment(lastSeen).format('YYYY-MM-DD'),
        mostEngagedUserName,
        mostEngagingEventsNotUsed,
        mostEngagingEventsUsed,
        newlyActiveUsers,
        newlyInactiveUsers,
        recentlyDisengagedUsers,
        recentlyEngagedEvents,
        recentlyEngagedUsers,
        score,
        scoreLookback,
        scoreTrendSlope30d,
        scoreTrendSlope7d,
        topEvents90Days,
        topEventsAllTime
      }}
    />
  );
};

export default {
  title: 'System|Organisms|StoriesAccountSummary'
};
