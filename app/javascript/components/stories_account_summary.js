import React, { useState } from 'react';
import moment from 'moment';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import Body from 'components/body';
import Button from 'components/button_with_icon';
import sherlockIcon from '../../assets/images/sherlock_bug.png';
import Subheading from 'components/subheading';
import { AccountEngagementStory } from './account_engagement_story';
import { BulletList } from 'components/bullet_list';
import { Steps } from './stories_steps';
import { StoryItem } from './story_item';
import { css } from './styling';
import { track } from 'util/track';

// Public: The account summary displays an overview of the latest metrics
//         for the currently viewed account.
//
//         Stories are intended to make the metrics easier to understand
//         by presenting them in natural language.
//
// accountName               - A String for the account name.
// activationRate            - A Float for the percentage of complete activation steps
//                             for a user, eg. 0.5.
// activeUserIncrease        - An Integer of the increase in active user count since the
//                             last period.
// adoptionRateAllTime       - A Float for the adoption rate of scored events since we
//                             started tracking this account.
// adoptionRateRecent        - A Float for the adoption rate of scored events for the
//                             scoring period.
// eventUsageDecreased       - An Array of Strings for the events that were used at
//                             least 30% less in the current period vs the last
//                             period.
// eventUsageIncreased       - An Array of Strings for the events that were used at
//                             least 30% more in the current period vs the last
//                             period.
// eventsNotTriggered        - An Array of Strings representing scored events that
//                             weren't triggered by an user in this account during
//                             the current scoring period.
// firstSeen                 - An Integer of the createdAt timestamp for a user in
//                             microseconds.
// incompleteSteps           - An Array of Strings representing the incomplete steps
//                             for the account activation.
// lastSeen                  - A String of the date user last seen the app, with
//                             format YYYY-MM-DD.
// mostEngagedUserName       - A String for the name of the most engaged user.
// mostEngagingEventsNotUsed - An Array of up to 5 Strings for the most engaging
//                             events not triggered by this account.
// mostEngagingEventsUsed    - An Array of up to 1- Strings for the most engaging
//                             events that were triggered by this account.
// newlyActiveUsers          - An Array of Strings for the names/emails of users who
//                             were newly active in the current scoring period.
// newlyInactiveUsers        - An Array of Strings for the names/emails of users who
//                             were newly inactive in the current scoring period.
// recentlyDisengagedUsers   - An Array of Strings for the names/emails of users
//                             who were recently disengaged in the last 7 days.
// recentlyEngagedEvents     - An Array of Strings for the events taken by the
//                             recently engaged users.
// recentlyEngagedUsers      - An Array of Strings for the names/emails of users
//                             who were recently engaged in the last 7 days.
// score                     - A Float of the most recent engagement score, eg. 0.5.
// scoreChange30d            - A Float of the change in the score since 30 days
//                             ago.
// scoreChange7d             - A Float of the change in the score since 7 days
//                             ago.
// scoreLookback             - An Integer of the score lookback (7, 30 or 60).
// topEvents90days           - An Array of Strings for the names of events most
//                             used in the last 90 days.
// topEventsAllTime          - An Array of Strings for the names of events most
//                             used for all time.
//
// Returns <React.Node>
export const StoriesAccountSummary = ({
  accountName,
  activationRate,
  activeUserIncrease,
  adoptionRateAllTime,
  adoptionRateRecent,
  eventUsageDecreased,
  eventUsageIncreased,
  eventsNotTriggered,
  firstSeen,
  incompleteSteps,
  lastActiveUser,
  lastSeen,
  mostEngagedUserName,
  mostEngagingEventsNotUsed,
  mostEngagingEventsUsed,
  newlyActiveUsers,
  newlyInactiveUsers,
  recentlyDisengagedUsers,
  recentlyEngagedEvents,
  recentlyEngagedUsers,
  score,
  scoreChange30d,
  scoreChange7d,
  scoreLookback,
  topEvents90Days,
  topEventsAllTime,
}) => {
  const [expanded, setExpanded] = useState(false);
  const monthsSinceFirstSeen = monthsFromDate(firstSeen);
  const daysSinceFirstSeen = daysFromDate(firstSeen);
  const tenure = tenureState({
    daysSinceFirstSeen,
    monthsSinceFirstSeen,
    scoreLookback,
  });
  const activation = activationState(activationRate);
  const inactiveFor = daysFromDate(lastSeen);
  const activity = activityState({ lastSeen: inactiveFor, scoreLookback });
  return (
    <StoryContainer>
      <>
        <Header>
          <div css={{ alignItems: 'center', display: 'flex' }}>
            <Image src={sherlockIcon} />
            <HeaderContent>
              <Title>
                Welcome, my friend. I've prepared some insights on this account
                for you.
              </Title>
              <Text>
                It's quite the interesting tale! Click View Story to see more.
              </Text>
            </HeaderContent>
          </div>
          <Button
            variant="primary"
            key="edit-score-save"
            icon="expand-alt"
            text={expanded ? 'Hide story' : 'View story'}
            onClick={() => {
              if (!expanded) {
                track('Story viewed - Account');
              }
              setExpanded(!expanded);
            }}
            css={{
              backgroundColor: '#FFC600',
              flexDirection: 'row-reverse',
              span: { marginRight: '1rem' },
              svg: { marginRight: '0 !important;' },
            }}
          />
        </Header>
        {expanded && (
          <>
            <ListContainer>
              <StoryList>
                {activity === 'active' ? (
                  <>
                    <TenureAndActivation
                      accountName={accountName}
                      activation={activation}
                      incompleteSteps={incompleteSteps}
                      tenure={tenure}
                    />
                    <AccountEngagementStory
                      {...{
                        accountName,
                        activeUserIncrease,
                        adoptionRateAllTime,
                        adoptionRateRecent,
                        eventUsageDecreased,
                        eventUsageIncreased,
                        eventsNotTriggered,
                        monthsSinceFirstSeen,
                        mostEngagedUserName,
                        mostEngagingEventsNotUsed,
                        mostEngagingEventsUsed,
                        newlyActiveUsers,
                        newlyInactiveUsers,
                        recentlyEngagedEvents,
                        recentlyEngagedUsers,
                        score,
                        scoreChange30d,
                        scoreChange7d,
                        scoreLookback,
                        tenure,
                      }}
                    />
                  </>
                ) : (
                  tenure !== 'brandNew' && (
                    <Inactive
                      accountName={accountName}
                      activity={activity}
                      inactiveFor={inactiveFor}
                      lastActiveUser={lastActiveUser}
                      lastSeen={lastSeen}
                      tenure={tenure}
                      topEvents90Days={topEvents90Days}
                      topEventsAllTime={topEventsAllTime}
                    />
                  )
                )}
              </StoryList>
            </ListContainer>
            <Footer onClick={() => setExpanded(false)}>
              Hide story{' '}
              <FontAwesomeIcon
                icon="compress-alt"
                css={{ height: '14px', marginLeft: '0.5em' }}
              />
            </Footer>
          </>
        )}
      </>
    </StoryContainer>
  );
};

const Footer = (props) => (
  <div
    css={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1em 0',
      fontSize: '14px',
      cursor: 'pointer',
    }}
    {...props}
  />
);

const Header = (props) => (
  <div
    css={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '90%',
      margin: '1rem 0',
    }}
    {...props}
  />
);

const HeaderContent = (props) => (
  <div
    css={{
      display: 'flex',
      height: '100%',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}
    {...props}
  />
);

const Title = (props) => (
  <h4
    css={{ fontSize: '16px', marginTop: 0, marginBottom: '0.5em' }}
    {...props}
  />
);

const Text = (props) => <span css={{ fontSize: '14px' }} {...props} />;

const StoryContainer = (props) => (
  <div
    css={{
      backgroundColor: 'white',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      marginBottom: '2rem',
      boxShadow: '0 1px 4px 0 rgba(0,0,0,0.15)',
      border: '1px solid #dddddd',
      borderRadius: '3px',
    }}
    {...props}
  />
);

const Image = (props) => (
  <img
    css={{
      height: '55px',
      marginRight: '1rem',
    }}
    {...props}
  />
);

const ListContainer = (props) => (
  <div
    css={css`
      display: flex;
      flex-direction: column;
      align-items: center;
      background-color: #e7f2fe;
      width: 100%;
      border-top: 1px solid #dddddd;
      border-bottom: 1px solid #dddddd;
      position: relative;

      :before {
        content: '';
        width: 0px;
        height: 0px;
        position: absolute;
        border-left: 10px solid transparent;
        border-right: 10px solid transparent;
        border-top: 10px solid transparent;
        border-bottom: 10px solid #dddddd;
        left: 6.5%;
        top: -20px;
      }

      :after {
        content: '';
        width: 0px;
        height: 0px;
        position: absolute;
        border-left: 10px solid transparent;
        border-right: 10px solid transparent;
        border-top: 10px solid transparent;
        border-bottom: 10px solid #e7f2fe;
        left: 6.5%;
        top: -19px;
      }
    `}
    {...props}
  />
);

const StoryList = (props) => (
  <ul
    css={{
      listStyleType: 'none',
      margin: '2rem',
      position: 'relative',
      width: '80%',
    }}
    {...props}
  />
);

const TenureAndActivation = ({
  accountName,
  activation,
  incompleteSteps = [],
  tenure,
}) => {
  const text = [];
  const hideStory = !activation || ['undefined', 'mature'].includes(tenure);
  text.push(tenureText({ accountName, tenure }));
  text.push(activationText({ accountName, activation, tenure }));
  return hideStory ? null : (
    <StoryItem icon={activationIcon(activation)}>
      <Subheading>{text.filter(Boolean).join(' and ')}.</Subheading>
      {incompleteSteps && incompleteSteps.length > 0 && (
        <IncompleteSteps
          activation={activation}
          incompleteSteps={incompleteSteps}
          tenure={tenure}
        />
      )}
    </StoryItem>
  );
};

// Private: Convert a timestamp into a String representing the
//          state of the user's tenure.
//
// daysSinceFirstSeen   - The Integer of days since the user was first seen.
// monthsSinceFirstSeen - The Integer of months since the user was first seen.
//
// Return String
const tenureState = ({
  daysSinceFirstSeen,
  monthsSinceFirstSeen,
  scoreLookback,
}) => {
  if (monthsSinceFirstSeen === undefined) return 'undefined';
  if (daysSinceFirstSeen <= scoreLookback) return 'brandNew';
  if (monthsSinceFirstSeen <= 3.5) return 'new';
  if (monthsSinceFirstSeen <= 6.5) return 'young';
  return 'mature';
};

// Private: Convert a date into an Integer of the months between that
//          date and now.
//
// date - The Integer of microseconds since the user's createdAt date and time.
//
// Return Integer
const monthsFromDate = (date) => {
  if (date === undefined || date === null) return;
  const createdAt = moment(new Date(date));
  return moment().diff(createdAt, 'months', true);
};

// Private: Convert a date into an Integer of the days since that date.
//
// date - The Integer of microseconds since the epoch began.
//
// Returns Integer
const daysFromDate = (date) => {
  if (date === undefined || date === null) return;
  const since = moment(new Date(date));
  return moment().diff(since, 'days');
};

const tenureText = ({ accountName, tenure }) => {
  return {
    brandNew: `${accountName} is one of your newer accounts`,
    new: `${accountName} is one of your newer accounts`,
    young: `${accountName} is one of your young, still adopting accounts`,
    mature: '',
    undefined: '',
  }[tenure];
};

// Private: Derive the state of the activity on an account based on
//          the number of days since it was last active and its scoring
//          duration.
//
// lastSeen      - An Integer of the days since the account was last active.
// scoreLookback - An Integer of the score lookback (7, 30 or 60).
//
// Return String
const activityState = ({ lastSeen, scoreLookback }) => {
  const daysSinceLookback = lastSeen - scoreLookback;
  if (daysSinceLookback < 1) return 'active';
  if (daysSinceLookback <= 30) return 'inactive';
  if (daysSinceLookback <= 60) return 'stagnant';
  if (daysSinceLookback <= 90) return 'drifting';
  return 'dormant';
};

const Inactive = (props) => (
  <StoryItem icon={inactiveIcon(props)}>
    <Subheading>
      {inactiveHeader[props.tenure][props.activity]({
        accountName: props.accountName,
        lastSeen: props.lastSeen,
      })}
    </Subheading>
    <Body>{inactiveText(props)}</Body>
  </StoryItem>
);

const inactiveHeader = {
  new: {
    inactive: ({ accountName }) => `Not a good start for ${accountName}.`,
    stagnant: ({ accountName }) => `Not a good start for ${accountName}.`,
    drifting: ({ accountName }) => `Not looking good for ${accountName}.`,
    dormant: () =>
      'Unfortunately, we do not have good news to share for this account.',
  },
  young: {
    inactive: ({ accountName }) => `Not a good start for ${accountName}.`,
    stagnant: ({ accountName }) => `Not a good start for ${accountName}.`,
    drifting: ({ accountName }) => `Not looking good for ${accountName}.`,
    dormant: () =>
      'Unfortunately, we do not have good news to share for this account.',
  },
  mature: {
    inactive: ({ accountName, lastSeen }) =>
      `The bad news is that ${accountName} has not been active since ${friendlyDate(
        lastSeen
      )}.`,
    stagnant: 'You should definitely be worried about this account.',
    drifting: () => 'This is a grave situation indeed.',
    dormant: () =>
      'Unfortunately, we do not have good news to share for this account.',
  },
  undefined: {
    inactive: () =>
      'Unfortunately, we do not have good news to share for this account. ',
    stagnant: () =>
      'Unfortunately, we do not have good news to share for this account. ',
    drifting: () =>
      'Unfortunately, we do not have good news to share for this account. ',
    dormant: () =>
      'Unfortunately, we do not have good news to share for this account. ',
  },
};

const inactiveText = ({
  accountName,
  activity,
  inactiveFor,
  lastActiveUser,
  lastSeen,
  tenure,
  topEvents90Days,
  topEventsAllTime,
}) => {
  const simplifiedTenure = ['mature', 'undefined'].includes(tenure)
    ? tenure
    : 'default';
  return {
    default: {
      inactive: [
        'The good news is that there still might be time to get them on the right track. ',
        topEvents90Days && topEvents90Days.length ? (
          <>
            <br />
            <br />
            <TopEvents activity={activity} events={topEvents90Days} />
          </>
        ) : null,
        <br />,
        <br />,
        <LastActiveUser user={lastActiveUser} lastSeen={lastSeen} />,
        ' That might be a good place to start when trying to save this account.',
      ],
      stagnant: [
        'The good news is that there still might be time to get them on the right track. ',
        topEvents90Days && topEvents90Days.length ? (
          <>
            <br />
            <br />
            <TopEvents activity={activity} events={topEvents90Days} />
          </>
        ) : null,
        <br />,
        <br />,
        <LastActiveUser user={lastActiveUser} lastSeen={lastSeen} />,
        ' That might be a good place to start when trying to save this account.',
      ],
      drifting: [
        `They have not been active for ${inactiveFor} days. `,
        <br />,
        <br />,
        'At this stage in their maturity, this is a grave sign. ',
        `${
          lastActiveUser
            ? `The last person to use your product was ${lastActiveUser} on ${friendlyDate(
                lastSeen
              )}. `
            : ''
        }`,
        'It might be worth connecting with this user to see if there is anything you can do to bring them back.',
      ],
      dormant: [
        `None of the good people from ${accountName} have been active for more than 90 days. `,
        'Quite the ghost town, if we are being honest. ',
        <br />,
        <br />,
        `If this account is still paying for your service, it might be best to
         steer clear. We feel confident in saying that this account qualifies,
         quite definitively, for "don't poke the bear" status.`,
        <br />,
        <br />,
        `If, however, they have stopped paying or have never paid, then maybe
         they would appreciate someone checking in to see if they have solved
         the pain for which they came to you in the first place. Their
         re-engagement is not very likely, but certainly stranger things have
         happened in this world...`,
      ],
    },
    mature: {
      inactive: [
        'The good news is that this is less than a month of inactivity - not a complete disaster. ',
        topEvents90Days && topEvents90Days.length ? (
          <>
            <br />
            <br />
            <TopEvents activity={activity} events={topEvents90Days} />
          </>
        ) : null,
        <br />,
        <br />,
        <LastActiveUser user={lastActiveUser} />,
        ' That might be a good place to start when trying to save this account.',
      ],
      stagnant: [
        `They have not been active since ${friendlyDate(
          lastSeen
        )}. You should be hearing the sirens calling in the distance. `,
        <br />,
        <br />,
        `If you would like to save this account, you should probably reach out to
        ${lastActiveUser} who was the last one active (on ${friendlyDate(
          lastSeen
        )}). `,
        <br />,
        <br />,
        "We don't deny that it may be too late to bring this account back, but certainly, some effort here is justified.",
      ],
      drifting: [
        `This account has not been active since ${friendlyDate(
          lastSeen
        )}. Surely a resurrection is in order. `,
        topEvents90Days && topEvents90Days.length ? (
          <>
            <br />
            <br />
            <TopEvents activity={activity} events={topEvents90Days} />
          </>
        ) : null,
        <br />,
        <br />,
        <LastActiveUser user={lastActiveUser} />,
        <br />,
        <br />,
        'This situation certainly challenges our optimism, but we wish you the best of luck.',
      ],
      dormant: [
        `None of the good people from ${accountName} have been active for more than 90 days. Quite the ghost town, if we are being honest. `,
        <br />,
        <br />,
        `If this account is still paying for your service, it might be best to
         steer clear. We feel confident in saying that this account qualifies,
         quite definitively, for "don't poke the bear" status.`,
        <br />,
        <br />,
        `If, however, they have stopped paying or have never paid, then maybe
         they would appreciate someone checking in to see if they have solved
         the pain for which they came to you in the first place. Their
         re-engagement is not very likely, but certainly stranger things have
         happened in this world...`,
      ],
    },
    undefined: {
      inactive: [
        `No one from this account have been active for
        ${inactiveFor || 'more than 90'} days. `,
        <br />,
        <br />,
        `This is certainly not good news. But If you would like to save this account,
        you should probably reach out to ${lastActiveUser} who was the last one active. `,
        <br />,
        <br />,
        "We don't deny that it may be too late to bring this account back, but certainly, some effort here is justified.",
      ],
      stagnant: [
        `No one from this account have been active for
        ${inactiveFor || 'more than 90'} days. `,
        <br />,
        <br />,
        `This is certainly not good news. But If you would like to save this account,
        you should probably reach out to ${lastActiveUser} who was the last one active. `,
        <br />,
        <br />,
        "We don't deny that it may be too late to bring this account back, but certainly, some effort here is justified.",
      ],
      drifting: [
        `No one from this account have been active for
        ${inactiveFor || 'more than 90'} days. `,
        <br />,
        <br />,
        `This is certainly not good news. But If you would like to save this account,
        you should probably reach out to ${lastActiveUser} who was the last one active. `,
        <br />,
        <br />,
        "We don't deny that it may be too late to bring this account back, but certainly, some effort here is justified.",
      ],
      dormant: [
        'This is a grave situation indeed. ',
        <br />,
        <br />,
        `None of the good people from ${accountName} have been active for more than 90 days. Quite the ghost town, if we are being honest. `,
        <br />,
        <br />,
        'If this account is still paying for your service, it might be best to steer clear. We feel confident in saying that this account qualifies, quite definitively, for "don\'t poke the bear" status. ',
        <br />,
        <br />,
        'If, however, they have stopped paying or have never paid, then maybe they would appreciate someone checking in to see if they have solved the pain for which they came to you in the first place. Their re-engagement is not very likely, but certainly stranger things have happened in this world...',
      ],
    },
  }[simplifiedTenure][activity];
};

const inactiveIcon = ({ tenure, activity }) => {
  const simplifiedTenure = tenure === 'mature' ? tenure : 'default';

  return {
    default: {
      inactive: '🚨',
      stagnant: '🚨',
      drifting: '🧟‍♂',
      dormant: '☠️',
    },
    mature: {
      inactive: '🤒',
      stagnant: '🚨',
      drifting: '🧟‍♂',
      dormant: '☠️',
    },
  }[simplifiedTenure][activity];
};

// Private: Convert the activation rate into a String representing
//          the current state.
//
// activationRate - A Float between 0 and 1 representing how many
//                  activation steps have been completed by the user.
//
// Return String
const activationState = (activationRate) => {
  if (activationRate < 0.3) return 'few';
  if (activationRate < 0.51) return 'minority';
  if (activationRate < 1) return 'majority';
  return 'complete';
};

const activationText = ({ accountName, activation, tenure }) => {
  if (['mature'].includes(tenure)) {
    return null;
  }

  return {
    brandNew: {
      few: 'it has not made a lot of progress toward Activation',
      minority: 'they have made some progress toward becoming Activated',
      majority: 'they are almost fully Activated',
      complete:
        'they are fully Activated - congratulations! They surely are set up for success',
    },
    new: {
      few: 'it has not made a lot of progress toward Activation',
      minority: 'they have made some progress toward becoming Activated',
      majority: 'they are almost fully Activated',
      complete:
        'they are fully Activated - congratulations! They surely are set up for success',
    },
    young: {
      few: 'has still not made a lot of progress toward Activation',
      minority: 'has still not become fully Activated',
      majority: 'they are almost fully Activated',
      complete: 'they are fully Activated',
    },
    undefined: {
      few: `${accountName} has not made a lot of progress toward Activation`,
      minority: `${accountName} has made some progress becoming Activated`,
      majority: `${accountName} has made some progress becoming Activated`,
      complete: `${accountName} is fully Activated!`,
    },
  }[tenure][activation];
};

const activationIcon = (activation) => {
  return {
    few: '😴',
    minority: '🛠',
    majority: '🚀',
    complete: '🎉',
  }[activation];
};

const TopEvents = ({ activity, events = [] }) => {
  if (!events || !events.length) return '';
  const text = eventsText({ activity });
  return (
    <>
      {text}
      <Steps steps={events} />
      {'.'}
    </>
  );
};

const LastActiveUser = ({ lastSeen, user }) => {
  if (!user) return null;
  return (
    <>
      The last user to be active was {user}
      {lastSeen && ` on ${friendlyDate(lastSeen)}`}.
    </>
  );
};

const IncompleteSteps = ({ activation, incompleteSteps, tenure }) => {
  if (activation === 'complete' || ['mature'].includes(tenure)) {
    return null;
  }

  const text = stepsText[tenure][activation](incompleteSteps);

  return (
    <Body>
      {text[0]}
      <BulletList steps={text[1]} />
      {text[2]}
    </Body>
  );
};

const stepsText = {
  brandNew: {
    few: (steps) => [
      'They need to complete these actions to become fully Activated:',
      steps,
      'Work with them to get these items done.',
    ],
    minority: (steps) => ['Work with them to complete: ', steps],
    majority: (steps) => [
      'Work with them to complete their final steps:',
      steps,
    ],
  },
  new: {
    few: (steps) => [
      'They need to complete these actions to become fully Activated:',
      steps,
      'Work with them to get these items done.',
    ],
    minority: (steps) => ['Work with them to complete: ', steps],
    majority: (steps) => [
      'Work with them to complete their final steps:',
      steps,
    ],
  },
  young: {
    few: (steps) => [
      'They need to complete these steps to become fully Activated:',
      steps,
      'This is a little concerning at this stage. Work with them to get these items done to ensure a bright future.',
    ],
    minority: (steps) => [
      'To get them to a good place (and set your mind at ease), work with them to complete:',
      steps,
    ],
    majority: (steps) => [
      'Work with them to complete their final steps:',
      steps,
      'There is a bright light at the end of this tunnel.',
    ],
  },
  undefined: {
    few: (steps) => [
      'They need to complete these actions to become fully Activated:',
      steps,
      'Work with them to get these items done. Remember - be tough, but fair.',
    ],
    minority: (steps) => [
      'Work with them to complete',
      steps,
      'Congratulate them on their efforts and encourage them to keep moving.',
    ],
    majority: (steps) => [
      'Their success (and yours) is within reach. Work with them to complete their final steps:',
      steps,
    ],
    complete: () =>
      'A tip of the hat - to both you and them - is in order. They are surely set up for success.',
  },
};

const eventsText = ({ activity }) =>
  activity === 'dormant'
    ? 'When this account was active, these were their favorite features: '
    : 'When they were active, their favorite events were: ';

const friendlyDate = (date) =>
  moment(date, 'YYYY-MM-DD').format('MMMM DD, YYYY');
