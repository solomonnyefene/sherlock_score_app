import React from 'react';
import Body from './body';
import { StoryItem } from './story_item';

// Public: Outputs the engagement story for an account in natural language.
//
// score  - An Integer of the current engagement score.
//
// tenure - A String of the tenure state for the account. Will be one of
//          'new', 'young', or 'mature'.
//
// Returns <React.Node>
export const AccountEngagementStory = ({ score, tenure }) => {
  const engagement = scoreState(score);
  return (
    <StoryItem>
      <Body>This is {introText({ engagement, tenure })}</Body>
    </StoryItem>
  );
};

const scoreState = score => {
  if (score < 26) return 'low';
  if (score < 76) return 'medium';
  return 'high';
};

const introText = ({ engagement, tenure }) => {
  if (!tenure) return inactiveIntro[engagement];
  return introChoices[tenure][engagement];
}

const introChoices = {
  new: {
    low: 'one of your least engaged, newer accounts.',
    medium: 'showing potential as one of your newer accounts.',
    high: 'one of your most engaged, newer accounts.'
  },
  young: {
    low: 'one of your least engaged, young accounts.',
    medium: 'showing promise as one of your young accounts.',
    high: 'one of your most engaged, young accounts.'
  },
  mature: {
    low:
      'one of your least engaged, mature accounts. They have been with you for x months, but we are concerned with their engagement level.',
    medium: 'a solid mature, account.',
    high:
      'one of your most engaged, mature accounts - the true backbone of a SaaS business!'
  }
};

const inactiveIntro = {
  low: 'one of your least engaged accounts. We are somewhat concerned with their engagement level.',
  medium: 'a stable account.',
  high: 'clearly one of your most engaged accounts.'
};
