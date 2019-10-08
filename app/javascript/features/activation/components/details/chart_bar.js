import React from 'react';

const calculatePercentage = (partialValue, totalValue) =>
  `${((100 * partialValue) / totalValue).toFixed(1)}%`;

const ChartBar = ({
  height,
  color,
  percentage,
  accountValue,
  total,
  scope,
  style
}) => {
  const label = scope === 'account' ? 'Account' : 'User';

  return (
    <Container height={height} style={style}>
      <Text>
        {accountValue} {label}
        {accountValue !== 1 && 's'} ({calculatePercentage(accountValue, total)})
      </Text>
      <Bar color={color} />
      <Text>
        <b>{percentage} activation</b>
      </Text>
    </Container>
  );
};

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
      fontSize: '12px',
      fontWeight: '300',
      textAlign: 'center'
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
