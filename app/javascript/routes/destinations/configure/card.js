import React from 'react';
import Button from 'components/button_with_icon';

const Card = ({ data }) => {
  const { email, connected } = data;

  const renderButtons = () => {
    if (connected) {
      return (
        <Button
          varienty="outline"
          text="Connected"
          icon="check-circle"
          iconColor="green"
          onClick={() => {}}
          css={{
            color: '#4d556a'
          }}
        />
      );
    }

    return <Button varienty="primary" text="Connect" onClick={() => {}} />;
  };

  return (
    <Container>
      <Span>{email}</Span>
      {renderButtons()}
    </Container>
  );
};

const Container = props => (
  <div
    css={{
      display: 'flex',
      alignItems: 'center',
      border: '1px solid #dddddd',
      padding: '1em',
      justifyContent: 'space-between',
      boxShadow: '0 4px 3px -3px #acacac',
    }}
    {...props}
  />
);

const Span = props => (
  <span
    css={{
      fontWeight: 'bold',
    }}
    {...props}
  />
);

export default Card;
