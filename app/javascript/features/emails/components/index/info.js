import React from 'react';

const Info = ({ title, value, icon, titleColor }) => (
  <Container>
    <Title color={titleColor}>{title}</Title>
    <Value>
      {icon} {value}
    </Value>
  </Container>
);

const Container = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      padding: '8px'
    }}
    {...props}
  />
);

const Title = props => (
  <span
    css={{
      fontSize: '14px',
      marginBottom: '16px',
      color: props.color || 'black'
    }}
    {...props}
  />
);

const Value = props => (
  <span
    css={{
      fontSize: '18px',
      fontWeight: 'bold'
    }}
    {...props}
  />
);

export default Info;
