import Body from 'components/body';
import React from 'react';

// Public: The account summary displays an overview of the latest metrics
//         for the currently viewed account.
//
//         Stories are intended to make the metrics easier to understand
//         by presenting them in natural language.
//
// Returns <React.Node>
export const StoriesAccountSummary = props => (
  <StoryContainer {...props}>
    <StoryHeading>Account Story</StoryHeading>
    <Body>Get insights and actionable tips on improving this account.</Body>
  </StoryContainer>
);

const StoryContainer = props => (
  <div
    css={{
      alignItems: 'center',
      backgroundColor: '#e7f2fe',
      display: 'flex',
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
      borderRadius: 10,
      justifyContent: 'center',
      marginRight: 20,
      padding: '5px 10px'
    }}
  >
    <Body css={{ fontWeight: 'bold', textTransform: 'uppercase' }}>{children}</Body>
  </div>
);
