import Body from 'components/body';
import Button from 'components/button_with_icon';
import React, { useState } from 'react';
import moment from 'moment';
import Subheading from 'components/subheading';

// Public: The account summary displays an overview of the latest metrics
//         for the currently viewed account.
//
//         Stories are intended to make the metrics easier to understand
//         by presenting them in natural language.
//
// activationRate  - A Float for the percentage of complete activation steps
//                   for a user, eg. 0.5.
// firstSeen       - An Integer of the createdAt timestamp for a user in
//                   microseconds.
// incompleteSteps - An Array of Strings representing the incomplete steps
//                   for the account activation.
//
// Returns <React.Node>
export const StoriesAccountSummary = ({
  activationRate,
  firstSeen,
  incompleteSteps
}) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <StoryContainer>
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
                incompleteSteps={incompleteSteps}
              />
            </StoryList>
          </Container>
        )}
      </>
    </StoryContainer>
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
    <Body css={{ textTransform: 'uppercase' }} strong>
      {children}
    </Body>
  </div>
);

const StoryItem = props => <li {...props} />;

const StoryList = props => (
  <ul css={{ listStyleType: 'disc', margin: '2rem' }} {...props} />
);

const TenureAndActivation = ({
  activationRate,
  firstSeen,
  incompleteSteps
}) => {
  const activation = activationState(activationRate);
  const tenure = tenureState(firstSeen);
  const text = [];
  text.push(tenureText(tenure));
  text.push(activationText({ activation, tenure }));
  return (
    <StoryItem>
      <Subheading>{text.join(' and ')}.</Subheading>
      {incompleteSteps.length > 0 && (
        <IncompleteSteps incompleteSteps={incompleteSteps} />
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

const IncompleteSteps = ({ incompleteSteps }) => (
  <Body>
    They need to complete these actions to become fully Activated:{' '}
    <Steps steps={incompleteSteps} />
    {'. '}
    Work with them to get these items done.
  </Body>
);

const Steps = ({ steps }) => (
  <>
    {listWithCommas(
      steps.map(text => (
        <span css={{ textDecoration: 'underline' }}>{text}</span>
      ))
    )}
  </>
);

const listWithCommas = steps => {
  switch (steps.length) {
    case 1:
      return steps[0];
    case 2:
      return (
        <>
          {steps[0]}
          {' and '}
          {steps[1]}
        </>
      );
    default:
      return [
        ...steps.slice(0, -1).map(step => (
          <>
            {step}
            {', '}
          </>
        )),
        ' and ',
        steps.slice(-1)
      ];
  }
};
