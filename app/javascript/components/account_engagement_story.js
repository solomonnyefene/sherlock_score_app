import React from 'react';
import Body from './body';
import { StoryItem } from './story_item';

// Public: Outputs the engagement story for an account in natural language.
//
//         The engagement stories are aimed at identifying trends in the
//         data and suggesting next steps for the customer to take.
//
// score              - A Float of the current engagement score, eg. 0.5.
// scoreTrendSlope30d - A Float representing the trend of the score over the
//                      last 30 days.
// scoreTrendSlope7d  - A Float representing the trend of the score over the
//                      last 30 days.
// tenure             - A String of the tenure state for the account. Will be
//                      one of 'new', 'young', or 'mature'.
//
// Returns <React.Node>
export const AccountEngagementStory = ({
  score,
  scoreTrendSlope30d,
  scoreTrendSlope7d,
  tenure
}) => {
  const engagement = scoreState(score);
  const scoreTrend = tenure === 'new' ? scoreTrendSlope7d : scoreTrendSlope30d
  const trend = trendState(scoreTrend);
  const change = `${Math.round(scoreTrend * 100)}%`;
  return (
    <StoryItem>
      <Body>This is {introText({ engagement, tenure })}</Body>
      <Body>{trendText[tenure][engagement][trend](change)}</Body>
    </StoryItem>
  );
};

const scoreState = score => {
  if (score < 0.26) return 'low';
  if (score < 0.76) return 'medium';
  return 'high';
};

const introText = ({ engagement, tenure }) => {
  if (!tenure) return inactiveIntro[engagement];
  return introChoices[tenure][engagement];
};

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
  low:
    'one of your least engaged accounts. We are somewhat concerned with their engagement level.',
  medium: 'a stable account.',
  high: 'clearly one of your most engaged accounts.'
};

const trendState = value => {
  if (value < -0.29) return 'decreasing';
  if (value > 0.29) return 'increasing';
  return 'stable';
};

const trendText = {
  new: {
    low: {
      decreasing: change =>
        `This account hasn't always been one of your least engaged, in fact, its engagement has dropped ${change} over the past 7-days.`,
      increasing: change =>
        `Over the past 7-days, this account's engagement has grown ${change}. This growth is significant and indicates that this account might be ready become one of your stronger accounts.`,
      stable: () => 'Its engagement has remained stable over the last period.'
    },
    medium: {
      decreasing: change =>
        `However this account's engagement has dropped ${change} over the past 7-days - which is cause for some concern.`,
      increasing: change =>
        `Over the past 7-days, this account's engagement has grown ${change}. This growth is significant and indicates that this account might be ready to become one of your stars.`,
      stable: () => 'Its engagement has remained stable over the last 7-days.'
    },
    high: {
      decreasing: change =>
        `While this account remains one of your most engaged, its overall engagement has dropped ${change} since the last period. This is something to keep an eye on.`,
      increasing: change =>
        `This account's engagement has grown ${change} over the last period. This growth is significant and indicates that this account might be ready to expand its usage. Clearly a future star.`,
      stable: () => 'Its engagement has remained stable over the last period.'
    }
  },
  young: {
    low: {
      decreasing: change => `This account hasn't always been one of your least engaged, in fact, its engagement has dropped ${change} over the past 30-days.`,
      increasing: change => `However, this account's engagement has grown ${change} over the past month. This growth is significant and indicates that this account might be ready to become one of your stronger accounts.`,
      stable: () => 'Its engagement has remained stable over the last month.'
    },
    medium: {
      decreasing: change => `However this account's engagement has dropped ${change} over the past 30-days - which is cause for some concern.`,
      increasing: change => `This account's engagement has grown ${change} over the past month. This growth is significant and indicates that this account may indeed be ready to become one of your stars.`,
      stable: () => 'Its engagement has remained stable over the last 30-days.'
    },
    high: {
      decreasing: change => `While this account remains one of your most engaged, its overall engagement has dropped ${change} over the past 30-days. This is something to keep an eye on.`,
      increasing: change => `This account's engagement has grown ${change} over the past 30 days. This growth is significant and indicates that this account might be ready to expand its usage. Clearly a future star.`,
      stable: () => 'Its engagement has remained stable over the last 30-days.'
    }
  },
  mature: {
    low: {
      decreasing: change => `At the same time, their engagement seems to be heading in the wrong direction. in fact, its engagement has dropped ${change} over the past 30-days.`,
      increasing: change => `With that said, their engagement has grown ${change} over the past month. This growth is strong and is a good sign for the overall health of this account.`,
      stable: () => 'While their engagement has remained relatively stable, it has {active users now - active users 30-days ago} fewer active users since last month.'
    },
    medium: {
      decreasing: change => `However this account's engagement has dropped ${change} over the past 30-days - which is cause for some concern.`,
      increasing: change => `Their engagement has grown ${change} over the past month. This growth is significant and indicates that this account might be ready become one of your stars.`,
      stable: () => 'Its engagement has remained stable over the last 30-days.'
    },
    high: {
      decreasing: change => `While this account remains one of your most engaged, its overall engagement has dropped ${change} over the past 30-days. This is may not prove to be a significant problem, but certainly something to keep an eye on.`,
      increasing: change => `This account's engagement has grown ${change} over the past 30 days. This growth is significant and indicates that this account might be ready to expand their usage - or become a key advocate for your business.`,
      stable: () => 'Their engagement has remained stable over the last 30-days.'
    }
  }
};
