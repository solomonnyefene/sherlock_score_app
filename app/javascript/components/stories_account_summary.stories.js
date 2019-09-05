import React from 'react';
import moment from 'moment';
import { StoriesAccountSummary as Component } from './stories_account_summary';
import { number } from '@storybook/addon-knobs';

export const StoriesAccountSummary = () => {
  const activationRate = number('Activation Rate', 0.5);
  const firstSeen = moment()
    .subtract(number('First Seen (months ago)', 3), 'months')
    .valueOf();
  return <Component activationRate={activationRate} firstSeen={firstSeen} />;
};

export default {
  title: 'System|Organisms|StoriesAccountSummary'
};
