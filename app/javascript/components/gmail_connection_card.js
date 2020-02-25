import Body from './body';
import Button from './button_with_icon';
import React from 'react';
import theme from '../theme';

export const GmailConnectionCard = ({ connected = false, email }) => (
  <Container>
    <Body css={{ marginBottom: 0 }} strong>
      {email}
    </Body>
    <Action connected={connected} />
  </Container>
);

const Action = ({ connected }) => {
  let options = {};
  if (connected) {
    options = {
      css: { color: theme.colors.darkText },
      icon: 'check-circle',
      iconColor: 'green',
      onClick: () => {},
      text: 'Connected',
      varienty: 'outline'
    };
  } else {
    options = {
      onClick: () => {},
      text: 'Connect',
      varienty: 'primary'
    };
  }
  return <Button {...options} />;
};

const Container = props => (
  <div
    css={{
      alignItems: 'center',
      border: `1px solid ${theme.colors.borderColor}`,
      boxShadow: '0 4px 3px -3px #acacac',
      display: 'flex',
      justifyContent: 'space-between',
      padding: '1em'
    }}
    {...props}
  />
);
