import React from 'react';
import moment from 'moment';
import { StoriesAccountSummary as Component } from './stories_account_summary';
import { array, number, text, date } from '@storybook/addon-knobs';

export const StoriesAccountSummary = () => {
  const accountName = text('Account Name', 'Google Inc');
  const activationRate = number('Activation Rate', 0.5);
  const incompleteSteps = array('Incomplete Steps', [
    'connected to segment',
    'segment saved'
  ]);
  const firstSeen = moment()
    .subtract(number('First Seen (months ago)', 3), 'months')
    .valueOf();
  const lastSeen = date('Last Seen', new Date('Sep 24 2019'));
  const engagementPeriod = number('Engagement Period', 7);
  const lastActiveUser = text('Last Active User', 'Larry Page');
  const topEvents = array('Top Events', ['connected to segment', 'segment saved']);
  return (
    <Component {...{
      accountName,
      activationRate,
      firstSeen,
      lastSeen: moment(lastSeen).format('YYYY-MM-DD'),
      incompleteSteps,
      engagementPeriod,
      lastActiveUser,
      topEvents90Days: topEvents,
      topEventsAllTime: topEvents
    }} />
  );
};

export default {
  title: 'System|Organisms|StoriesAccountSummary'
};
