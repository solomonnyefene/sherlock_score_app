import Body from 'components/body';
import Button from 'components/button_with_icon';
import React, { useState } from 'react';
import moment from 'moment';

// Public: The account summary displays an overview of the latest metrics
//         for the currently viewed account.
//
//         Stories are intended to make the metrics easier to understand
//         by presenting them in natural language.
//
// activationRate - A Float for the percentage of complete activation steps
//                  for a user, eg. 0.5.
// firstSeen      - An Integer of the createdAt timestamp for a user in
//                  microseconds.
//
// Returns <React.Node>
export const StoriesAccountSummary = props => (
  <StoryContainer>
    <Main {...props} />
  </StoryContainer>
);

// Private: This extra component is in place to allow us to use React
//          Hooks when the parent is wrapped with Gatekeeper.
//
//          It prevents an error occuring about the mutation of React
//          hooks due to the way that `withGatekeeper` wraps its
//          target component.
//
// Return <React.Node>
const Main = ({ activationRate, firstSeen }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <Container>
        <StoryHeading>Account Story</StoryHeading>
        <Body css={{ flexGrow: 1 }}>
          {!expanded &&
            'Get insights and actionable tips on improving this account.'}
        </Body>
        <Button
          onClick={() => setExpanded(!expanded)}
          icon="expand-alt"
          varienty="outline"
        />
      </Container>
      {expanded && (
        <Container>
          <StoryList>
            <TenureAndActivation
              activationRate={activationRate}
              firstSeen={firstSeen}
            />
          </StoryList>
        </Container>
      )}
    </>
  );
};

const Container = props => (
  <div
    css={{
      alignItems: 'center',
      display: 'flex'
    }}
    {...props}
  />
);

const StoryContainer = props => (
  <div
    css={{
      backgroundColor: '#e7f2fe',
      display: 'flex',
      flexDirection: 'column',
      marginBottom: '2rem',
      padding: '1rem'
    }}
    {...props}
  />
);

const StoryHeading = ({ children }) => (
  <div
    css={{
      backgroundColor: '#fad948',
      borderRadius: 13,
      justifyContent: 'center',
      marginRight: 20,
      padding: '5px 10px'
    }}
  >
    <Body css={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
      {children}
    </Body>
  </div>
);

const StoryItem = props => <li {...props} />;

const StoryList = props => (
  <ul css={{ listStyleType: 'disc', margin: '2rem' }} {...props} />
);

const TenureAndActivation = ({ activationRate, firstSeen }) => {
  const activation = activationState(activationRate);
  const tenure = tenureState(firstSeen);
  const text = [];
  text.push(tenureText(tenure));
  text.push(activationText({ activation, tenure }));
  return (
    <StoryItem>
      <Body>{text.join(' and ')}.</Body>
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
    mature: null
  }[state];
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
    },
    mature: {
      few: null,
      minority: null,
      majority: null,
      complete: null
    }
  }[tenure][activation];
};
