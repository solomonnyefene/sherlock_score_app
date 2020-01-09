import React from 'react';

const TitleInfo = ({ title, info, bold, secondary, circleColor }) => (
  <Container>
    <Title bold={bold}>{title}</Title>
    <Info secondary={secondary}>
      {circleColor && <Circle color={circleColor} />} {info}
    </Info>
  </Container>
);

const Container = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column'
    }}
    {...props}
  />
);

const Title = props => (
  <span
    css={{
      fontSize: props.bold ? '14px' : '12px',
      fontWeight: props.bold ? 'bold' : 'normal',
      marginBottom: '16px',
      color: props.bold ? '#4D556A' : '#ACACAC'
    }}
    {...props}
  />
);

const Info = props => (
  <span
    css={{
      display: 'flex',
      alignItems: 'center',
      fontSize: '14px',
      color: props.secondary ? '#2983ED' : '#4D556A'
    }}
    {...props}
  />
);

const Circle = props => (
  <div
    css={{
      display: 'inline-block',
      borderRadius: '50%',
      height: '20px',
      width: '20px',
      backgroundColor: props.color,
      marginRight: '5px'
    }}
    {...props}
  />
);

export default TitleInfo;
