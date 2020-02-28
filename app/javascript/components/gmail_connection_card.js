import Body from './body';
import Button from './button_with_icon';
import React from 'react';
import theme from '../theme';

export const GmailConnectionCard = ({ connected = false, email }) => (
  <Container>
    <Body className="mb-0" strong>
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
    className="border border-gray-500 border-solid items-center shadow flex justify-between p-4"
    {...props}
  />
);
