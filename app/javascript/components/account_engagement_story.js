import React from 'react';

import BodyComponent from './body';
import Subheading from './subheading';
import { BulletList } from './bullet_list';
import { Steps } from './stories_steps';
import { StoryItem } from './story_item';
import { percentage } from 'util/format';

const Body = props => <BodyComponent css={{ marginLeft: 40 }} {...props} />;

// Public: Outputs the engagement story for an account in natural language.
//
//         The engagement stories are aimed at identifying trends in the
//         data and suggesting next steps for the customer to take.
//
// accountName               - A String for the account name.
// activeUserIncrease        - An Integer of the change in active user count since
//                             the last period. The value is the result of the
//                             equation `active_users_current_period - active_users_last_period`.
//                             This means that a positive number is an increase in
//                             active users and a negative number represents a
//                             decrease in active users.
// adoptionRateAllTime       - A Float for the adoption rate of scored events since we
//                             started tracking this account.
// adoptionRateRecent        - A Float for the adoption rate of scored events for
//                             the scoring period.
// disengagedUserFeatures    - An Array of Strings containing the features recently
//                             disengaged users stopped using.
// eventsNotTriggered        - An Array of strings representing the events not
//                             triggered by any user in an account during the
//                             current scoring period.
// mostEngagedUserName       - A String for the name of the most engaged user.
// mostEngagingEventsNotUsed - An Array of up to 5 Strings for the most engaging
//                             events that haven't been used by the current
//                             account.
// mostEngagingEventsUsed    - An Array of up to 10 Strings for the most engaging
//                             events that have been used by the current account.
// newlyActiveUsers          - An Array of Strings containing the names/emails of
//                             the users who were newly active in the current
//                             scoring period.
// newlyInactiveUsers        - An Array of Strings containing the names/emails of
//                             the users who were newly inactive in the current
//                             scoring period.
// recentlyDisengagedUsers   - An Array of Strings containing the names/emails of
//                             the users who were disengaged in the last 7 days.
// recentlyEngagedEvents     - An Array of Strings for the most used events by the
//                             recently engaged users.
// recentlyEngagedUsers      - An Array of Strings containing the names/emails of
//                             the users who were recentlt engaged in the last 7
//                             days.
// score                     - A Float of the current engagement score, eg. 0.5.
// scoreChange30d            - A Float of the change in the score since 30 days
//                             ago.
// scoreChange7d             - A Float of the change in the score since 7 days
//                             ago.
// scoreLookback             - An Integer of the score lookback (7, 30 or 60).
// tenure                    - A String of the tenure state for the account. Will
//                             be one of 'new', 'young', 'mature' or 'undefined'.
//
// Returns <React.Node>
export const AccountEngagementStory = ({
  accountName,
  activeUserIncrease = 0,
  adoptionRateAllTime,
  adoptionRateRecent,
  disengagedUserFeatures = [],
  eventsNotTriggered = [],
  monthsSinceFirstSeen,
  mostEngagedUserName,
  mostEngagingEventsNotUsed = [],
  mostEngagingEventsUsed = [],
  newlyActiveUsers = [],
  newlyInactiveUsers = [],
  recentlyDisengagedUsers = [],
  recentlyEngagedEvents = [],
  recentlyEngagedUsers = [],
  score,
  scoreChange30d,
  scoreChange7d,
  scoreLookback,
  tenure
}) => {
  const engagement = scoreState(score);
  const scoreChange = ['brandNew', 'new'].includes(engagement)
    ? scoreChange7d
    : scoreChange30d;
  const trend = trendState(scoreChange);
  const trendChange = percentage(scoreChange);
  const userTrend = userTrendState(activeUserIncrease);
  return (
    <StoryItem icon={introIcon[tenure][engagement][userTrend]}>
      <Intro
        accountName={accountName}
        engagement={engagement}
        monthsSinceFirstSeen={monthsSinceFirstSeen}
        tenure={tenure}
      />
      <TrendSentence
        {...{
          engagement,
          tenure,
          trend,
          trendChange
        }}
      />
      <UserTrendSentence
        {...{
          engagement,
          newlyActiveUsers,
          newlyInactiveUsers,
          trend,
          userTrend
        }}
      />
      {trend === 'stable' && (
        <AdoptionRateSentence
          {...{
            adoptionRateAllTime,
            adoptionRateRecent,
            eventsNotTriggered,
            scoreLookback
          }}
        />
      )}
      <UserEngagementSentences
        {...{
          disengagedUserFeatures,
          eventsNotTriggered,
          recentlyDisengagedUsers,
          recentlyEngagedEvents,
          recentlyEngagedUsers,
          trend
        }}
      />
      {userTrend === 'growing' && (
        <MostEngagingEventsUsed events={mostEngagingEventsUsed} />
      )}
      {trend !== 'stable' && (
        <MostEngagingEventsNotUsed events={mostEngagingEventsNotUsed} />
      )}
      <Summary
        {...{
          engagement,
          mostEngagedUserName,
          tenure,
          trend
        }}
      />
    </StoryItem>
  );
};

const scoreState = score => {
  if (score < 0.26) return 'low';
  if (score < 0.76) return 'medium';
  return 'high';
};

const Intro = ({ accountName, engagement, monthsSinceFirstSeen, tenure }) => (
  <Subheading>
    {['undefined', 'mature'].includes(tenure) ? accountName : 'This'}
    {' is '}
    {introChoices[tenure][engagement](monthsSinceFirstSeen)}
  </Subheading>
);

const defaultIntroIcons = {
  alert: '🚨',
  eyes: '👀',
  fire: '🔥',
  rock: '🤘',
  strong: '💪'
};

const introIcon = {
  brandNew: {
    high: {
      shrinking: defaultIntroIcons.eyes,
      growing: defaultIntroIcons.fire,
      stable: defaultIntroIcons.fire
    },
    low: {
      shrinking: defaultIntroIcons.alert,
      growing: defaultIntroIcons.alert,
      stable: defaultIntroIcons.alert
    },
    medium: {
      shrinking: defaultIntroIcons.eyes,
      growing: defaultIntroIcons.strong,
      stable: defaultIntroIcons.strong
    }
  },
  new: {
    high: {
      shrinking: defaultIntroIcons.eyes,
      growing: defaultIntroIcons.fire,
      stable: defaultIntroIcons.fire
    },
    low: {
      shrinking: defaultIntroIcons.alert,
      growing: defaultIntroIcons.alert,
      stable: defaultIntroIcons.alert
    },
    medium: {
      shrinking: defaultIntroIcons.eyes,
      growing: defaultIntroIcons.strong,
      stable: defaultIntroIcons.strong
    }
  },
  young: {
    high: {
      shrinking: defaultIntroIcons.eyes,
      growing: defaultIntroIcons.fire,
      stable: defaultIntroIcons.fire
    },
    low: {
      shrinking: defaultIntroIcons.alert,
      growing: defaultIntroIcons.alert,
      stable: defaultIntroIcons.alert
    },
    medium: {
      shrinking: defaultIntroIcons.eyes,
      growing: defaultIntroIcons.strong,
      stable: defaultIntroIcons.strong
    }
  },
  mature: {
    high: {
      shrinking: defaultIntroIcons.rock,
      growing: defaultIntroIcons.rock,
      stable: defaultIntroIcons.rock
    },
    low: {
      shrinking: defaultIntroIcons.alert,
      growing: defaultIntroIcons.alert,
      stable: defaultIntroIcons.alert
    },
    medium: {
      shrinking: defaultIntroIcons.strong,
      growing: defaultIntroIcons.strong,
      stable: defaultIntroIcons.strong
    }
  },
  undefined: {
    high: {
      shrinking: defaultIntroIcons.fire,
      growing: defaultIntroIcons.fire,
      stable: defaultIntroIcons.fire
    },
    low: {
      shrinking: defaultIntroIcons.alert,
      growing: defaultIntroIcons.alert,
      stable: defaultIntroIcons.alert
    },
    medium: {
      shrinking: defaultIntroIcons.strong,
      growing: defaultIntroIcons.strong,
      stable: defaultIntroIcons.strong
    }
  }
};

const introChoices = {
  brandNew: {
    low: () => 'one of your least engaged, newer accounts.',
    medium: () => 'showing potential as one of your newer accounts.',
    high: () => 'one of your most engaged, newer accounts.'
  },
  new: {
    low: () => 'one of your least engaged, newer accounts.',
    medium: () => 'showing potential as one of your newer accounts.',
    high: () => 'one of your most engaged, newer accounts.'
  },
  young: {
    low: () => 'one of your least engaged, young accounts.',
    medium: () => 'showing promise as one of your young accounts.',
    high: () => 'one of your most engaged, young accounts.'
  },
  mature: {
    low: monthsSinceFirstSeen =>
      `one of your least engaged, mature accounts. They have been with you for ${monthsSinceFirstSeen} months, but we are concerned with their engagement level.`,
    medium: () => 'a solid mature, account.',
    high: () =>
      'one of your most engaged, mature accounts - the true backbone of a SaaS business!'
  },
  undefined: {
    low: () =>
      'one of your least engaged accounts. We are somewhat concerned with their engagement level.',
    medium: () => 'a stable account.',
    high: () => 'clearly one of your most engaged accounts.'
  }
};

const trendState = value => {
  if (value < -0.29) return 'decreasing';
  if (value > 0.29) return 'increasing';
  return 'stable';
};

const TrendSentence = ({ engagement, tenure, trend, trendChange }) => (
  <Body>
    {trendText[tenure][engagement][trend]({
      trendChange
    })}
  </Body>
);

const trendText = {
  brandNew: {
    low: {
      decreasing: () => '',
      increasing: () => '',
      stable: () => ''
    },
    medium: {
      decreasing: () => '',
      increasing: () => '',
      stable: () => ''
    },
    high: {
      decreasing: () => '',
      increasing: () => '',
      stable: () => ''
    }
  },
  new: {
    low: {
      decreasing: ({ trendChange }) => (
        <>
          <NegativeText>
            This account hasn't always been one of your least engaged,
          </NegativeText>
          in fact, its engagement has dropped {trendChange} over the past
          7-days. Some factors include:
        </>
      ),
      increasing: ({ trendChange }) => (
        <>
          <PositiveText>
            Over the past 7-days, this account's engagement has grown{' '}
            {trendChange}.{' '}
          </PositiveText>
          This growth is significant and indicates that this account might be
          ready become one of your stronger accounts. Their growth is due to:
        </>
      ),
      stable: () => 'Its engagement has remained stable over the last period.'
    },
    medium: {
      decreasing: ({ trendChange }) => (
        <>
          <NegativeText>
            However this account's engagement has dropped {trendChange}{' '}
          </NegativeText>
          over the past 7-days - which is cause for some concern. Some factors
          include:
        </>
      ),
      increasing: ({ trendChange }) => (
        <>
          <PositiveText>
            Over the past 7-days, this account's engagement has grown{' '}
            {trendChange}.
          </PositiveText>{' '}
          This growth is significant and indicates that this account might be
          ready to become one of your stars. Their growth is due to:
        </>
      ),
      stable: () => 'Its engagement has remained stable over the last 7-days.'
    },
    high: {
      decreasing: ({ trendChange }) => (
        <>
          <NegativeText>
            While this account remains one of your most engaged, its overall
            engagement has dropped {trendChange} since the last period.
          </NegativeText>{' '}
          This is something to keep an eye on. Some factors include:
        </>
      ),
      increasing: ({ trendChange }) => (
        <>
          <PositiveText>
            This account's engagement has grown {trendChange} over the last
            period.
          </PositiveText>{' '}
          This growth is significant and indicates that this account might be
          ready to expand its usage. Clearly a future star. Their growth is due
          to:
        </>
      ),
      stable: () => 'Its engagement has remained stable over the last period.'
    }
  },
  young: {
    low: {
      decreasing: ({ trendChange }) => (
        <>
          <NegativeText>
            This account hasn't always been one of your least engaged,
          </NegativeText>{' '}
          in fact, its engagement has dropped {trendChange} over the past
          30-days. Some factors include:
        </>
      ),
      increasing: ({ trendChange }) => (
        <>
          <PositiveText>
            However, this account's engagement has grown {trendChange} over the
            past month.
          </PositiveText>{' '}
          This growth is significant and indicates that this account might be
          ready to become one of your stronger accounts. Their growth is due to:
        </>
      ),
      stable: () => 'Its engagement has remained stable over the last month.'
    },
    medium: {
      decreasing: ({ trendChange }) => (
        <>
          <NegativeText>
            However this account's engagement has dropped {trendChange}
          </NegativeText>{' '}
          over the past 30-days - which is cause for some concern. Some factors
          include:
        </>
      ),
      increasing: ({ trendChange }) => (
        <>
          <PositiveText>
            This account's engagement has grown {trendChange} over the past
            month.
          </PositiveText>{' '}
          This growth is significant and indicates that this account may indeed
          be ready to become one of your stars. Their growth is due to:
        </>
      ),
      stable: () => 'Its engagement has remained stable over the last 30-days.'
    },
    high: {
      decreasing: ({ trendChange }) => (
        <>
          <NegativeText>
            While this account remains one of your most engaged, its overall
            engagement has dropped {trendChange} over the past 30-days.
          </NegativeText>{' '}
          This is something to keep an eye on. Some factors include:
        </>
      ),
      increasing: ({ trendChange }) => (
        <>
          <PositiveText>
            This account's engagement has grown {trendChange} over the past 30
            days.
          </PositiveText>{' '}
          This growth is significant and indicates that this account might be
          ready to expand its usage. Clearly a future star. Their growth is due
          to:
        </>
      ),
      stable: () => 'Its engagement has remained stable over the last 30-days.'
    }
  },
  mature: {
    low: {
      decreasing: ({ trendChange }) => (
        <>
          <NegativeText>
            At the same time, their engagement seems to be heading in the wrong
            direction.
          </NegativeText>{' '}
          In fact, its engagement has dropped {trendChange} over the past
          30-days. Some clues:
        </>
      ),
      increasing: ({ trendChange }) => (
        <>
          <PositiveText>
            With that said, their engagement has grown {trendChange} over the
            past month.
          </PositiveText>{' '}
          This growth is strong and is a good sign for the overall health of
          this account. Their growth is due to:
        </>
      ),
      stable: () => ''
    },
    medium: {
      decreasing: ({ trendChange }) => (
        <>
          <NegativeText>
            However this account's engagement has dropped {trendChange}
          </NegativeText>{' '}
          over the past 30-days - which is cause for some concern. Some clues:
        </>
      ),
      increasing: ({ trendChange }) => (
        <>
          <PositiveText>
            Their engagement has grown {trendChange} over the past month.
          </PositiveText>{' '}
          This growth is significant and indicates that this account might be
          ready become one of your stars. Their growth is due to:
        </>
      ),
      stable: () => 'Its engagement has remained stable over the last 30-days.'
    },
    high: {
      decreasing: ({ trendChange }) => (
        <>
          <NegativeText>
            While this account remains one of your most engaged, its overall
            engagement has dropped {trendChange} over the past 30-days.
          </NegativeText>{' '}
          This is may not prove to be a significant problem, but certainly
          something to keep an eye on. Some factors in this drop include:
        </>
      ),
      increasing: ({ trendChange }) => (
        <>
          <PositiveText>
            This account's engagement has grown {trendChange} over the past 30
            days.
          </PositiveText>{' '}
          This growth is significant and indicates that this account might be
          ready to expand their usage - or become a key advocate for your
          business. Their growth is coming from:
        </>
      ),
      stable: () =>
        'Their engagement has remained stable over the last 30-days.'
    }
  },
  undefined: {
    high: {
      decreasing: ({ trendChange }) => (
        <>
          <NegativeText>
            While this account remains one of your most engaged, its overall
            engagement has dropped {trendChange} over the past 30-days.
          </NegativeText>{' '}
          This is may not prove to be a significant problem, but certainly
          something to keep an eye on.
        </>
      ),
      increasing: ({ trendChange }) => (
        <>
          <PositiveText>
            This account's engagement has grown {trendChange} over the past 30
            days.
          </PositiveText>{' '}
          This growth is significant and indicates that this account might be
          ready to expand their usage - or become a key advocate for your
          business.
        </>
      ),
      stable: () =>
        'Their engagement has remained stable over the last 30-days.'
    },
    low: {
      decreasing: ({ trendChange }) => (
        <>
          <NegativeText>
            At the same time, their engagement seems to be heading in the wrong
            direction.
          </NegativeText>{' '}
          In fact, its engagement has dropped {trendChange} over the past
          30-days.
        </>
      ),
      increasing: ({ trendChange }) => (
        <>
          <PositiveText>
            With that said, their engagement has grown {trendChange} over the
            past month.
          </PositiveText>{' '}
          This growth is strong and is a good sign for the overall health of
          this account.
        </>
      ),
      stable: () => ''
    },
    medium: {
      decreasing: ({ trendChange }) => (
        <>
          <NegativeText>
            However this account's engagement has dropped {trendChange}
          </NegativeText>{' '}
          over the past 30-days - which is cause for some concern.
        </>
      ),
      increasing: ({ trendChange }) => (
        <>
          <PositiveText>
            The good news is that their engagement has grown {trendChange} over
            the past month.
          </PositiveText>{' '}
          This growth is significant and indicates that this account might be
          ready become one of your stars.
        </>
      ),
      stable: () => 'Its engagement has remained stable over the last 30-days.'
    }
  }
};

const userTrendState = activeUserIncrease => {
  if (activeUserIncrease > 0) return 'growing';
  if (activeUserIncrease < 0) return 'shrinking';
  return 'stable';
};

const UserTrendSentence = ({
  engagement,
  newlyActiveUsers,
  newlyInactiveUsers,
  trend,
  userTrend
}) => (
  <Body>
    {userTrendText[trend][userTrend]({
      engagement,
      newlyActiveUsers,
      newlyInactiveUsers
    })}
  </Body>
);

const userTrendText = {
  decreasing: {
    growing: () => '',
    stable: () => '',
    shrinking: ({ newlyInactiveUsers }) =>
      newlyInactiveUsers && newlyInactiveUsers.length
        ? [
            `Some users became inactive recently - `,
            <Steps steps={newlyInactiveUsers} />,
            '.'
          ]
        : null
  },
  increasing: {
    growing: ({ newlyActiveUsers }) =>
      newlyActiveUsers && newlyActiveUsers.length
        ? [
            `It has added more active users recently - `,
            <Steps steps={newlyActiveUsers} />,
            '.'
          ]
        : null,
    stable: () => '',
    shrinking: () => ''
  },
  stable: {
    growing: ({ engagement, newlyActiveUsers }) => [
      engagement === 'low' ? 'On the bright side, they have ' : 'It has ',
      'added more active users recently. ',
      newlyActiveUsers && newlyActiveUsers.length ? (
        <>
          They are <Steps steps={newlyActiveUsers} />.
        </>
      ) : null
    ],
    stable: () => '',
    shrinking: ({ engagement, newlyInactiveUsers = [] }) =>
      newlyInactiveUsers && newlyInactiveUsers.length
        ? [
            engagement === 'low'
              ? 'While their engagement has remained relatively stable, they have'
              : 'However, it has',
            ' fewer active users recently - ',
            <Steps steps={newlyInactiveUsers} />,
            engagement === 'low'
              ? ' stopped engaging.'
              : ` ${
                  newlyInactiveUsers.length > 1 ? 'were' : 'was'
                } not active recently.`
          ]
        : null
  }
};

const AdoptionRateSentence = ({
  adoptionRateAllTime,
  adoptionRateRecent,
  eventsNotTriggered = [],
  scoreLookback
}) => (
  <Body>
    The account's all-time adoption rate is{' '}
    {percentage(Number(adoptionRateAllTime))} and{' '}
    {percentage(Number(adoptionRateRecent))} over the last {scoreLookback} days
    {eventsNotTriggered.length
      ? '. No one on the account has done the following events: '
      : ''}
    <BulletList steps={eventsNotTriggered} />
  </Body>
);

const UserEngagementSentences = ({
  disengagedUserFeatures,
  eventsNotTriggered,
  recentlyDisengagedUsers,
  recentlyEngagedEvents,
  recentlyEngagedUsers,
  trend
}) =>
  trend !== 'stable' && (
    <>
      <UserEngagementText
        {...{
          recentlyDisengagedUsers,
          recentlyEngagedUsers,
          trend
        }}
      />
      <UserEngagementFeaturesText
        {...{
          disengagedUserFeatures,
          eventsNotTriggered,
          recentlyEngagedEvents,
          trend
        }}
      />
    </>
  );

const UserEngagementText = ({
  recentlyDisengagedUsers,
  recentlyEngagedUsers,
  trend
}) => {
  const users = {
    decreasing: recentlyDisengagedUsers,
    increasing: recentlyEngagedUsers
  }[trend];
  if (!users) return null;
  return (
    <Body>
      <Steps steps={users} />
      {users.length === 1 ? ' has ' : ' have '}
      become much
      {trend === 'increasing' ? ' more ' : ' less '}
      engaged recently.
    </Body>
  );
};

const UserEngagementFeaturesText = ({
  disengagedUserFeatures,
  eventsNotTriggered,
  recentlyEngagedEvents,
  trend
}) => {
  return {
    decreasing: (
      <>
        {disengagedUserFeatures && (
          <Body>
            They have stopped using the following features as much as they had
            been: <BulletList steps={disengagedUserFeatures} />
          </Body>
        )}
        {eventsNotTriggered && (
          <Body>
            They have not used
            <BulletList steps={eventsNotTriggered} />
            this period.
          </Body>
        )}
      </>
    ),
    increasing: recentlyEngagedEvents && (
      <Body>
        Their favorite features of all time include:{' '}
        <BulletList steps={recentlyEngagedEvents} />
      </Body>
    )
  }[trend];
};

const Summary = ({ engagement, mostEngagedUserName, tenure, trend }) => (
  <>
    <StoryItem icon={summaryIcon[engagement][trend]}>
      <Subheading>
        {summaryText[tenure][engagement][trend]({ mostEngagedUserName })[0]}
      </Subheading>
    </StoryItem>
    <Body>
      {summaryText[tenure][engagement][trend]({ mostEngagedUserName })[1]}
    </Body>
  </>
);

const summaryIcon = {
  high: {
    decreasing: '🔥',
    increasing: '🔥',
    stable: '🔥'
  },
  low: {
    decreasing: '🚨',
    increasing: '📈',
    stable: '😐'
  },
  medium: {
    decreasing: '📞',
    increasing: '👍',
    stable: '👍'
  }
};

const summaryText = {
  brandNew: {
    high: {
      decreasing: () => [
        'Even with a drop in engagement, this account remains as one of your most engaged new accounts. ',
        "Keep an eye on them to ensure that this recent drop doesn't become epidemic."
      ],
      increasing: ({ mostEngagedUserName }) => [
        'Overall, we are supremely impressed with this account and optimistic that it will become one of your future stars. ',
        `Stay close to the top users (namely ${mostEngagedUserName}) for the next couple of months to ensure strong adoption and a solid bedrock of engagement!`
      ],
      stable: ({ mostEngagedUserName }) => [
        'Overall, this is one of your strongest new accounts. ',
        `They are well-positioned to become one of your future stars. Be sure to stay in touch with the top users (namely ${
          mostEngagedUserName.url ? (
            <a href={mostEngagedUserName.url}>{mostEngagedUserName.name}</a>
          ) : (
            mostEngagedUserName
          )
        }) to secure their bright future.`
      ]
    },
    low: {
      decreasing: ({ mostEngagedUserName }) => [
        'It seems as though this account has run off the tracks a bit. ',
        `You may want to check-in with ${mostEngagedUserName} - the most engaged user on this account. `,
        'They may be the key to putting this account back on the right path.'
      ],
      increasing: ({ mostEngagedUserName }) => [
        'There is still hope with this account, but you have work to do to ensure a good foundation. ',
        `We recommend connecting with ${mostEngagedUserName} - the most engaged user on this account. This is a good place to start.`
      ],
      stable: ({ mostEngagedUserName }) => [
        'This account is not very engaged, but holding steady, so you might want to direct your attention elsewhere. ',
        `But if you'd like to encourage growth here, ${mostEngagedUserName} is probably the best place to start.`
      ]
    },
    medium: {
      decreasing: ({ mostEngagedUserName }) => [
        `You may want to check in with ${mostEngagedUserName} and see if this recent drop in engagement was a one-time issue or if there are larger, fundamental problems. `,
        'We would hate to see them lose interest in your product so early on in their lifecycle. Remind them why they fell in love with you in the first place!'
      ],
      increasing: () => [
        'While this account is not one of your highest flyers, you should be encouraged by its recent growth. ',
        'It is showing true signs of value and may soon become one of your stars. Keep an eye on this one - there is much about which to be optimistic here.'
      ],
      stable: ({ mostEngagedUserName }) => [
        'Keep in touch with this account. With a little push, it can easily become one of your stars. ',
        `${mostEngagedUserName} has been most engaged lately and is probably the best place to start. Reach out and see if you can get them excited about some of your other features.`
      ]
    }
  },
  new: {
    high: {
      decreasing: () => [
        'Even with a drop in engagement, this account remains as one of your most engaged new accounts. ',
        "Keep an eye on them to ensure that this recent drop doesn't become epidemic."
      ],
      increasing: ({ mostEngagedUserName }) => [
        'Overall, we are supremely impressed with this account and optimistic that it will become one of your future stars. ',
        `Stay close to the top users (namely ${mostEngagedUserName}) for the next couple of months to ensure strong adoption and a solid bedrock of engagement!`
      ],
      stable: ({ mostEngagedUserName }) => [
        'Overall, this is one of your strongest new accounts. ',
        `They are well-positioned to become one of your future stars. Be sure to stay in touch with the top users (namely ${
          mostEngagedUserName.url ? (
            <a href={mostEngagedUserName.url}>{mostEngagedUserName.name}</a>
          ) : (
            mostEngagedUserName
          )
        }) to secure their bright future.`
      ]
    },
    low: {
      decreasing: ({ mostEngagedUserName }) => [
        'It seems as though this account has run off the tracks a bit. ',
        `You may want to check-in with ${mostEngagedUserName} - the most engaged user on this account. `,
        'They may be the key to putting this account back on the right path.'
      ],
      increasing: ({ mostEngagedUserName }) => [
        'There is still hope with this account, but you have work to do to ensure a good foundation. ',
        `We recommend connecting with ${mostEngagedUserName} - the most engaged user on this account. This is a good place to start.`
      ],
      stable: ({ mostEngagedUserName }) => [
        'This account is not very engaged, but holding steady, so you might want to direct your attention elsewhere. ',
        `But if you'd like to encourage growth here, ${mostEngagedUserName} is probably the best place to start.`
      ]
    },
    medium: {
      decreasing: ({ mostEngagedUserName }) => [
        `You may want to check in with ${mostEngagedUserName} and see if this recent drop in engagement was a one-time issue or if there are larger, fundamental problems. `,
        'We would hate to see them lose interest in your product so early on in their lifecycle. Remind them why they fell in love with you in the first place!'
      ],
      increasing: () => [
        'While this account is not one of your highest flyers, you should be encouraged by its recent growth. ',
        'It is showing true signs of value and may soon become one of your stars. Keep an eye on this one - there is much about which to be optimistic here.'
      ],
      stable: ({ mostEngagedUserName }) => [
        'Keep in touch with this account. With a little push, it can easily become one of your stars. ',
        `${mostEngagedUserName} has been most engaged lately and is probably the best place to start. Reach out and see if you can get them excited about some of your other features.`
      ]
    }
  },
  young: {
    high: {
      decreasing: () => [
        'Even with a drop in engagement, this account remains as one of your most engaged, young accounts. ',
        'Keep a close eye on them though to ensure that this recent drop does not become epidemic.'
      ],
      increasing: ({ mostEngagedUserName }) => [
        'Overall, we are happy to see an account with such high engagement and potential for expansion at this stage. ',
        `You may want to connect with ${mostEngagedUserName} and look for opportunities for additional use cases and growth opportunities.`
      ],
      stable: ({ mostEngagedUserName }) => [
        'Overall, this is one of your strongest new accounts. ',
        `They are well-positioned to become one of your future stars. Be sure to stay in touch with the top users (namely ${mostEngagedUserName}) to secure their bright future.`
      ]
    },
    low: {
      decreasing: ({ mostEngagedUserName }) => [
        `You may want to check in with ${mostEngagedUserName} and see if this drop in engagement was a one-time issue or if there are larger, fundamental problems.`,
        'We would hate to see them lose interest in your product so early on in their lifecycle.'
      ],
      increasing: ({ mostEngagedUserName }) => [
        'There is still hope with this account, but you have some work to do.',
        `As with anything in life, a solid foundation with your product is essential for future prosperity. We recommend connecting with ${mostEngagedUserName} - the most engaged user on this account. This is a good place to start.`
      ],
      stable: ({ mostEngagedUserName }) => [
        'While this account is less engaged, it does remain stable.',
        `No major action is needed here, but if you want to try to increase their engagement, you might want to start with ${mostEngagedUserName}.`
      ]
    },
    medium: {
      decreasing: ({ mostEngagedUserName }) => [
        `You may want to check in with ${mostEngagedUserName} and see if this was a one-time issue or if there are larger, fundamental problems. `,
        'Even with a drop in engagement, this account remains stable. Stay in touch and be sure they remain loyal.'
      ],
      increasing: () => [
        'While this account is not one of your highest flyers, you should be encouraged by its recent growth. ',
        'It is showing true signs of value and may soon become one of your stars. Keep an eye on this one - there is much about which to be optimistic here.'
      ],
      stable: () => [
        'This account is stable. ',
        'No specific action is required. Your attention is better directed elsewhere.'
      ]
    }
  },
  mature: {
    high: {
      decreasing: () => [
        'Even with a drop in engagement, this account remains as one of your most engaged, so treat them as such. ',
        'Stay in touch and be sure this drop does not become epidemic!'
      ],
      increasing: () => [
        'Overall, we are supremely impressed with this account and you would do well to pay attention to how and why they use your product so that you can create more accounts in this mold! They should be one of your top advocates!'
      ],
      stable: () => [
        'Overall, this is one of your strongest accounts. ',
        "Help them find even more use cases and don't forget - they may teach you more than you can teach them. Learn from them - this is truly the only way you can make more accounts just like them!"
      ]
    },
    low: {
      decreasing: ({ mostEngagedUserName }) => [
        'Most certainly a cause for concern - and a true test of your optimism. ',
        `But it is no time to throw in the towel! We challenge you to turn this account around - starting with ${mostEngagedUserName} - its most engaged user.`
      ],
      increasing: ({ mostEngagedUserName }) => [
        'This is a story of hope. All is certainly not lost. ',
        `With their recent engagement, they are showing a penchant for growth. We recommend connecting with ${mostEngagedUserName} - the most engaged user on this account. This is a good place to start.`
      ],
      stable: ({ mostEngagedUserName }) => [
        'While the engagement here is obviously not great, it is relatively stable. ',
        'They may be getting just enough value to stick around, but it might be worth some effort to help them become more engaged. ',
        `You could connect with ${mostEngagedUserName} and see if there are opportunities to expand usage.`
      ]
    },
    medium: {
      decreasing: ({ mostEngagedUserName }) => [
        `You may want to check in with ${mostEngagedUserName} and see if this drop was a one-time issue or if there are larger, fundamental problems with the account. `,
        'We would hate to see their engagement drop any further.'
      ],
      increasing: () => [
        'While this account is not one of your highest flyers, it is still a solid account and showing a penchant to become more than that. ',
        'Keep in touch with this account and see if there is an opportunity to make them one of your stars. There is much about which to be encouraged.'
      ],
      stable: () => [
        'For the most part, this account is holding tight. ',
        'No specific action is required. Your time and attention is better spent elsewhere.'
      ]
    }
  },
  undefined: {
    high: {
      decreasing: () => [
        'Even with a drop in engagement, this account remains as one of your most engaged, so treat them as such. ',
        'Stay in touch to ensure they remain loyal.'
      ],
      increasing: () => [
        'Overall, we are supremely impressed with this account. ',
        'You would do well to pay attention to how and why they use your product so that you can create more accounts in this mold!'
      ],
      stable: () => [
        'Overall, this is one of your strongest accounts. ',
        "Help them find even more use cases and don't forget - they may teach you more than you can teach them. Learn from them - this is truely the only way you can make more accounts just like them!"
      ]
    },
    low: {
      decreasing: ({ mostEngagedUserName }) => [
        `You may want to check-in with ${mostEngagedUserName} - the most engaged user on this account. `,
        "This is a good place to start in order to get this account back in line and growing. You have some work ahead of you, but don't despair. A turn around is possible!"
      ],
      increasing: ({ mostEngagedUserName }) => [
        'All is not lost here. There is still hope. ',
        `We recommend connecting with ${mostEngagedUserName} - the most engaged user on this account to help take advantage of this recent growth and move this account to another level.`
      ],
      stable: ({ mostEngagedUserName }) => [
        'Generally we are concerned with this account. ',
        `Try to connect with ${mostEngagedUserName} - the most engaged user on the account - and see if there is a way to put them on a path to growth.`
      ]
    },
    medium: {
      decreasing: ({ mostEngagedUserName }) => [
        `You may want to check in with ${mostEngagedUserName} and see if this drop was a one-time issue or if there are larger, fundamental problems with the account.`
      ],
      increasing: () => [
        'While this account is not one of your highest flyers, you should be encouraged by its recent growth. ',
        'It is showing true signs of value and may soon become one of your stars. Keep an eye on this one - there is much about which to be optimistic here.'
      ],
      stable: () => [
        'For the most part, this account is holding tight. ',
        'No specific action is required. Your time and attention is better served elsewhere.'
      ]
    }
  }
};

const MostEngagingEventsUsed = ({ events }) => (
  <Body>
    The key features for this account include:
    <BulletList steps={events} />
  </Body>
);

const MostEngagingEventsNotUsed = ({ events }) => (
  <Body>
    No one on the account has ever used some of your most important features.
    Try to get them to use <BulletList steps={events} />
    to drive even higher engagement.
  </Body>
);

const PositiveText = props => <strong css={{ color: '#5ec29f' }} {...props} />;
const NegativeText = props => <strong css={{ color: '#E6455A' }} {...props} />;
