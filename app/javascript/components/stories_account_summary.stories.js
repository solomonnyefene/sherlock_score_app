import React from 'react';
import moment from 'moment';
import { StoriesAccountSummary as Component } from './stories_account_summary';
import { array, number } from '@storybook/addon-knobs';

export const StoriesAccountSummary = () => {
  const activationRate = number('Activation Rate', 0.5);
  const incompleteSteps = array('Incomplete Steps', [
    'connected to segment',
    'segment saved'
  ]);
  const firstSeen = moment()
    .subtract(number('First Seen (months ago)', 3), 'months')
    .valueOf();
  return <Component {...{ activationRate, firstSeen, incompleteSteps }} />;
};

export default {
  title: 'System|Organisms|StoriesAccountSummary'
};
