import React from 'react';

const ChartBar = ({ height, color, percentage, accountValue, style }) => (
  <Container height={height} style={style}>
    <Text>
      {accountValue} account
      {accountValue !== 1 && 's'}
    </Text>
    <Bar color={color} />
    <Text>
      <b>{percentage}% activation</b>
    </Text>
  </Container>
);

const Container = ({ height, ...props }) => (
  <div
    css={{
      display: 'flex',
      flex: 1,
      flexDirection: 'column',
      justifyContent: 'flex-end',
      alignItems: 'center',
      height: `${height}%`
    }}
    {...props}
  />
);

const Text = props => (
  <span
    css={{
      fontFamily: '"Proxima Nova", "Lato", sans-serif',
      fontSize: '14px',
      fontWeight: '300'
    }}
    {...props}
  />
);

const Bar = ({ color, ...props }) => (
  <div
    css={{
      height: '80%',
      width: '100%',
      backgroundColor: color,
      margin: '10px 0'
    }}
    {...props}
  />
);

export default ChartBar;
