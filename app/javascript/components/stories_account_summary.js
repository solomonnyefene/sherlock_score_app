import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import API from '../api';
import Body from 'components/body';
import Button from 'components/button_with_icon';
import Subheading from 'components/subheading';
import moment from 'moment';
import { css } from './styling';
import { AccountEngagementStory } from './account_engagement_story';
import { Steps } from './stories_steps';
import { StoryItem } from './story_item';
import { UserContext } from '../index';
import { withGatekeeper } from 'components/with_gatekeeper';
import sherlockIcon from '../../assets/images/yellow_circle_bug.png';

// Public: The account summary displays an overview of the latest metrics
//         for the currently viewed account.
//
//         Stories are intended to make the metrics easier to understand
//         by presenting them in natural language.
//
// accountName             - A String for the account name.
// activationRate          - A Float for the percentage of complete activation steps
//                           for a user, eg. 0.5.
// activeUserChange        - An Integer of the change in active user count since the
//                           last period.
// adoptionRateAllTime     - A Float for the adoption rate of scored events since we
//                           started tracking this account.
// adoptionRateRecent      - A Float for the adoption rate of scored events for the
//                           scoring period.
// eventsNotTriggered      - An Array of Strings representing scored events that
//                           weren't triggered by an user in this account during
//                           the current scoring period.
// firstSeen               - An Integer of the createdAt timestamp for a user in
//                           microseconds.
// incompleteSteps         - An Array of Strings representing the incomplete steps
//                           for the account activation.
// lastSeen                - A String of the date user last seen the app, with
//                           format YYYY-MM-DD.
// mostEngagedUserName     - A String for the name of the most engaged user.
// newlyActiveUsers        - An Array of Strings for the names/emails of users who
//                           were newly active in the current scoring period.
// newlyInactiveUsers      - An Array of Strings for the names/emails of users who
//                           were newly inactive in the current scoring period.
// recentlyDisengagedUsers - An Array of Strings for the names/emails of users
//                           who were recently disengaged in the last 7 days.
// recentlyEngagedUsers    - An Array of Strings for the names/emails of users
//                           who were recently engaged in the last 7 days.
// recentlyEngagedEvents   - An Array of Strings for the events taken by the
//                           recently engaged users.
// score                   - A Float of the most recent engagement score, eg. 0.5.
// scoreLookback           - An Integer of the score lookback (7, 30 or 60).
// scoreTrendSlope30d      - A Float representing the trend of the score over the
//                           last 30 days.
// scoreTrendSlope7d       - A Float representing the trend of the score over the
//                           last 7 days.
//
// Returns <React.Node>
export const StoriesAccountSummary = ({
  accountName,
  activationRate,
  activeUserChange,
  adoptionRateAllTime,
  adoptionRateRecent,
  eventsNotTriggered,
  firstSeen,
  incompleteSteps,
  lastActiveUser,
  lastSeen,
  mostEngagedUserName,
  newlyActiveUsers,
  newlyInactiveUsers,
  recentlyDisengagedUsers,
  recentlyEngagedUsers,
  recentlyEngagedEvents,
  score,
  scoreLookback,
  scoreTrendSlope30d,
  scoreTrendSlope7d,
  topEvents90Days,
  topEventsAllTime
}) => {
  const [expanded, setExpanded] = useState(false);
  const tenure = tenureState(firstSeen);
  const activation = activationState(activationRate);
  const [activity, inactiveFor] = activityState({ lastSeen, scoreLookback });
  return (
    <StoryContainer>
      <>
        <Header>
          <span style={{ display: 'flex', alignItems: 'center' }}>
            <Image src={sherlockIcon} />
            <HeaderContent>
              <Title>
                Welcome, my friend. I've prepared some insights on this account
                for you.
              </Title>
              <Text>
                This is one of your newer accounts, and it's an interesting
                story.
              </Text>
            </HeaderContent>
          </span>
          <Button
            varienty="primary"
            key="edit-score-save"
            icon="expand-alt"
            text={expanded ? 'Hide story' : 'View story'}
            onClick={() => setExpanded(!expanded)}
            css={{
              backgroundColor: '#FFC600',
              flexDirection: 'row-reverse',
              span: { marginRight: '1rem' },
              svg: { marginRight: '0 !important;' }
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
                      activation={activation}
                      incompleteSteps={incompleteSteps}
                      tenure={tenure}
                    />
                    <AccountEngagementStory
                      {...{
                        activeUserChange,
                        adoptionRateAllTime,
                        adoptionRateRecent,
                        eventsNotTriggered,
                        mostEngagedUserName,
                        newlyActiveUsers,
                        newlyInactiveUsers,
                        recentlyEngagedEvents,
                        score,
                        scoreLookback,
                        scoreTrendSlope30d,
                        scoreTrendSlope7d,
                        tenure
                      }}
                    />
                  </>
                ) : (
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

const Footer = props => (
  <div
    css={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1em 0',
      fontSize: '14px',
      cursor: 'pointer'
    }}
    {...props}
  />
);

const Header = props => (
  <div
    css={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '90%',
      margin: '1rem 0'
    }}
    {...props}
  />
);

const HeaderContent = props => (
  <div
    css={{
      display: 'flex',
      height: '100%',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }}
    {...props}
  />
);

const Title = props => (
  <h4 css={{ fontSize: '14px', marginBottom: '0.5em' }} {...props} />
);

const Text = props => <span css={{ fontSize: '14px' }} {...props} />;

const StoryContainer = props => (
  <div
    css={{
      backgroundColor: 'white',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      marginBottom: '2rem',
      boxShadow: '0 1px 4px 0 rgba(0,0,0,0.15)',
      border: '1px solid #dddddd',
      borderRadius: '3px'
    }}
    {...props}
  />
);

const Image = props => (
  <img
    css={{
      height: '50px',
      marginRight: '1rem'
    }}
    {...props}
  />
);

const ListContainer = props => (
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

const StoryList = props => (
  <ul
    css={{
      width: '80%',
      position: 'relative',
      listStyleType: 'none',
      margin: '2rem'
    }}
    {...props}
  />
);

const Inactive = props => {
  const text = inactiveText(props);
  return (
    <StoryItem icon={inactiveIcon(props)}>
      <Subheading>
        Not {props.activity === 'dormant' ? 'looking good' : 'a good start'} for{' '}
        {props.accountName}.
      </Subheading>
      <Body>{text}</Body>
    </StoryItem>
  );
};

const TenureAndActivation = ({ tenure, activation, incompleteSteps = [] }) => {
  const text = [];
  text.push(tenureText(tenure));
  text.push(activationText({ activation, tenure }));
  return (
    <StoryItem icon={activationIcon(activation)}>
      <Subheading>{text.filter(Boolean).join(' and ')}.</Subheading>
      {incompleteSteps &&
        incompleteSteps.length > 0 && (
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
// firstSeen - The Integer of microseconds since the user's createdAt
//             date and time.
//
// Return String
const tenureState = firstSeen => {
  if (!firstSeen) return 'undefined';
  const createdAt = moment(new Date(firstSeen));
  const monthsDiff = moment().diff(createdAt, 'months');
  if (monthsDiff <= 3) return 'new';
  if (monthsDiff > 3 && monthsDiff <= 6) return 'young';
  return 'mature';
};

const tenureText = state => {
  return {
    new: 'This is one of your newer accounts',
    young: 'This is one of your young, still adopting accounts',
    mature: 'This is one of your mature accounts'
  }[state];
};

// Private: Convert a String of last seen date into an Integer of
//          number of days an account is inactive
//
// lastSeen      - A String of the date user last seen the app, with
//                 format YYYY-MM-DD.
// scoreLookback - An Integer of the score lookback (7, 30 or 60).
//
// Return Integer
const activityState = ({ lastSeen, scoreLookback }) => {
  const lastActive = moment(lastSeen, 'YYYY-MM-DD');
  const daysDiff = moment().diff(lastActive, 'days');
  if (daysDiff < scoreLookback) return ['active', null];
  if (daysDiff < scoreLookback + 30) return ['inactive', daysDiff];
  if (daysDiff < scoreLookback + 60) return ['stagnant', daysDiff];
  if (daysDiff < scoreLookback + 90) return ['drifting', daysDiff];
  return ['dormant', daysDiff];
};

const inactiveText = ({
  accountName,
  tenure,
  activity,
  inactiveFor,
  lastSeen,
  lastActiveUser,
  topEvents90Days,
  topEventsAllTime
}) => {
  const simplifiedTenure = tenure === 'mature' ? tenure : 'default';
  return {
    default: {
      inactive: [
        `The bad news is that this account has not been active in ${inactiveFor} days. `,
        'The good news is that there still might be time to get them on the right track. ',
        <TopEvents activity={activity} events={topEvents90Days} />,
        <LastActiveUser user={lastActiveUser} lastSeen={lastSeen} />,
        'That might be a good place to start when trying to save this account.'
      ],
      stagnant: [
        `The bad news is that this account has not been active in ${inactiveFor} days. `,
        'The good news is that there still might be time to get them on the right track. ',
        <TopEvents activity={activity} events={topEvents90Days} />,
        <LastActiveUser user={lastActiveUser} lastSeen={lastSeen} />,
        'That might be a good place to start when trying to save this account.'
      ],
      drifting: [
        `They have not been active for ${inactiveFor} days. `,
        'At this stage in their maturity, this is a grave sign. ',
        `${
          lastActiveUser
            ? `The last person to use your product was ${lastActiveUser} on ${lastSeen}. `
            : ''
        }`,
        'It might be worth connecting with this user to see if there is anything you can do to bring them back.'
      ],
      dormant: [
        'Unfortunately, we do not have good news to share for this account.',
        `None of the good people from ${accountName} have been active for more than 90 days.`,
        'Quite the ghost town, if we are being honest.',
        <Body>
          If this account is still paying for your service, it might be best to
          steer clear. We feel confident in saying that this account qualifies,
          quite definitively, for "don't poke the bear" status.
        </Body>,
        <Body>
          If, however, they have stopped paying or have never paid, then maybe
          they would appreciate someone checking in to see if they have solved
          the pain for which they came to you in the first place. Their
          re-engagement is not very likely, but certainly stranger things have
          happened in this world...
        </Body>
      ]
    },
    mature: {
      inactive: [
        `The bad news is that ${accountName} has not been active since ${lastSeen}. `,
        'The good news is that this is less than a month of inactivity - not a complete disaster.',
        <TopEvents activity={activity} events={topEvents90Days} />,
        <LastActiveUser user={lastActiveUser} lastSeen={lastSeen} />,
        'That might be a good place to start when trying to save this account.'
      ],
      stagnant: [
        `You should definitely be worried about this account. They have not been active since ${lastSeen}. `,
        'You should be hearing the sirens calling in the distance. ',
        'If you would like to save this account, you should probably reach out to ',
        `${lastActiveUser} who was the last one active (on ${lastSeen}). `,
        "We don't deny that it may be too late to bring this account back, but certainly, some effort here is justified."
      ],
      drifting: [
        `This is a grave situation indeed. This account has not been active since ${lastSeen}. `,
        'Surely a resurrection is in order. ',
        <TopEvents activity={activity} events={topEventsAllTime} />,
        <LastActiveUser user={lastActiveUser} lastSeen={lastSeen} />,
        'This situation certainly challenges our optimism, but we wish you the best of luck.'
      ],
      dormant: [
        'Unfortunately, we do not have good news to share for this account.',
        `None of the good people from ${accountName} have been active for more than 90 days.`,
        'Quite the ghost town, if we are being honest.',
        <Body>
          If this account is still paying for your service, it might be best to
          steer clear. We feel confident in saying that this account qualifies,
          quite definitively, for "don't poke the bear" status.
        </Body>,
        <Body>
          If, however, they have stopped paying or have never paid, then maybe
          they would appreciate someone checking in to see if they have solved
          the pain for which they came to you in the first place. Their
          re-engagement is not very likely, but certainly stranger things have
          happened in this world...
        </Body>
      ]
    }
  }[simplifiedTenure][activity];
};

const inactiveIcon = ({ tenure, activity }) => {
  const simplifiedTenure = tenure === 'mature' ? tenure : 'default';

  return {
    default: {
      inactive: '🚨',
      stagnant: '🚨',
      drifting: '🧟‍♂',
      dormant: '☠️'
    },
    mature: {
      inactive: '🤒',
      stagnant: '🚨',
      drifting: '🧟‍♂',
      dormant: '☠️'
    }
  }[simplifiedTenure][activity];
};

// Private: Convert the activation rate into a String representing
//          the current state.
//
// activationRate - A Float between 0 and 1 representing how many
//                  activation steps have been completed by the user.
//
// Return String
const activationState = activationRate => {
  if (activationRate < 0.3) return 'few';
  if (activationRate < 0.51) return 'minority';
  if (activationRate < 1) return 'majority';
  return 'complete';
};

const activationText = ({ activation, tenure }) => {
  if (tenure === 'mature') {
    return null;
  }
  return {
    new: {
      few: 'it has not made a lot of progress toward Activation',
      minority: 'they have made some progress toward becoming Activated',
      majority: 'they are almost fully Activated',
      complete:
        'they are fully Activated - congratulations! They surely are set up for success'
    },
    young: {
      few: 'has still not made a lot of progress toward Activation',
      minority: 'has still not become fully Activated',
      majority: 'they are almost fully Activated',
      complete: 'they are fully Activated'
    }
  }[tenure][activation];
};

const activationIcon = activation => {
  return {
    few: '😴',
    minority: '🛠',
    majority: '🚀',
    complete: '🎉'
  }[activation];
};

const IncompleteSteps = ({ activation, incompleteSteps, tenure }) => {
  const steps = <Steps steps={incompleteSteps} />;
  const text = stepsText({ activation, tenure })(steps);

  return (
    text && (
      <ul
        css={{
          listStyleType: 'disc',
          margin: '1rem 0'
        }}
      >
        {text[0]}
        <li css={{ margin: '0.5rem 2rem', span: { textDecoration: 'none' } }}>
          {text[1]}
        </li>
        {text[2]}
      </ul>
    )
  );
};

const TopEvents = ({ activity, events = [] }) => {
  if (!events || !events.length) return '';
  const text = eventsText({ activity });
  return (
    <Body>
      {text}
      <Steps steps={events} />
      {'.'}
    </Body>
  );
};

const LastActiveUser = ({ user, lastSeen }) => {
  if (!user || !lastSeen) return '';
  return `The last user to be active was ${user} on ${lastSeen}. `;
};

const stepsText = ({ activation, tenure }) => {
  if (activation === 'complete' || tenure === 'mature') {
    return () => '';
  }
  return {
    new: {
      few: steps => [
        'They need to complete these actions to become fully Activated:',
        steps,
        'Work with them to get these items done.'
      ],
      minority: steps => ['Work with them to complete ', steps],
      majority: steps => [
        'Work with them to complete their final steps:',
        steps
      ]
    },
    young: {
      few: steps => [
        'They need to complete these steps to become fully Activated:',
        steps,
        'This is a little concerning at this stage. Work with them to get these items done to ensure a bright future.'
      ],
      minority: steps => [
        'To get them to a good place (and set your mind at ease), work with them to complete:',
        steps
      ],
      majority: steps => [
        'Work with them to complete their final steps:',
        steps,
        'There is a bright light at the end of this tunnel.'
      ]
    }
  }[tenure][activation];
};

const eventsText = ({ activity }) =>
  activity === 'dormant'
    ? 'When this account was active, these were their favorite features: '
    : 'When they were active, their favorite events were: ';

// Public: A wrapper to handle fetching the data that the StoriesAccountSummary
//         relies on.
//
// accountId - An Integer of the account ID.
// scoreId   - An Integer of the score ID.
//
// Return <React.Node>
const Component = ({ accountId, scoreId }) => (
  <UserContext.Consumer>
    {user => <StoriesSummary {...{ accountId, scoreId }} user={user} />}
  </UserContext.Consumer>
);

// Public: A wrapper to handle fetching the data that the StoriesAccountSummary
//         relies on.
//
// accountId - An Integer of the account ID.
// scoreId   - An Integer of the score ID.
// user      - An Object representing the current user:
//             :features - An Object where the keys are the feature name and
//                         the value is the enabled state of that feature
//                         for that user.
//
// Return <React.Node>
const StoriesSummary = ({
  accountId,
  scoreId,
  user: { features: { stories = false } = {} }
}) => {
  const [data, setData] = useState({});
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!stories || loaded) return;
    API.get(`/app/scores/${scoreId}/account_stories/${accountId}`).then(
      response => {
        setData(response);
        setLoaded(true);
      }
    );
  });
  if (!loaded) return null;
  return (
    <StoriesAccountSummary
      {...{
        accountName: data.name,
        activationRate: data.activation_rate,
        activeUserChange: data.active_user_change,
        adoptionRateAllTime: data.adoption_rate_all_time,
        adoptionRateRecent: data.adoption_rate_recent,
        eventsNotTriggered: data.events_not_triggered,
        firstSeen: data.first_seen,
        incompleteSteps: data.incomplete_steps,
        lastActiveUser: data.last_active_user_name,
        lastSeen: data.last_seen,
        mostEngagedUserName: data.most_engaged_user_name,
        newlyActiveUsers: data.newly_active_user_list,
        newlyInactiveUsers: data.newly_inactive_user_list,
        recentlyDisengagedUsers: data.recently_disengaged_user_list,
        recentlyEngagedUsers: data.recently_engaged_user_list,
        recentlyEngagedEvents: data.recently_engaged_events,
        score: data.score,
        scoreLookback: data.lookback,
        scoreTrendSlope30d: data.score_trend_slope_30d,
        scoreTrendSlope7d: data.score_trend_slope_7d,
        topEvents90Days: data.top_events_90_days,
        topEventsAllTime: data.top_events_all_time,
      }}
    />
  );
};

export default Component;
