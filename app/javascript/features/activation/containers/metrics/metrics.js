import React from 'react';

import BarChart from 'features/activation/containers/bar_chart/bar_chart';
import InfoHeader from 'features/activation/components/details/info_header';

const borderless = {
  borderTopWidth: 0,
  borderLeftWidth: 0
};

const Metrics = ({ data, scope, style }) => {
  const { totalAccounts, averageActivation, barData } = data;

  const label = scope === 'account' ? 'Account' : 'User';
  return (
    <Container style={style}>
      <InfoContainer>
        <InfoHeader
          style={borderless}
          label={`${label}s`}
          info={totalAccounts}
        />
        <InfoHeader
          style={borderless}
          label={`Average ${label.toLowerCase()} activation`}
          info={averageActivation}
        />
      </InfoContainer>
      <BarContainer>
        <Title>Activation distribution</Title>
        <BarChart
          containerStyle={{ height: '350px' }}
          criteria={barData}
          total={totalAccounts}
          scope={scope}
        />
      </BarContainer>
    </Container>
  );
};

const Container = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      backgroundColor: '#ffffff',
      borderStyle: 'solid',
      borderWidth: '2px',
      borderColor: '#dddddd'
    }}
    {...props}
  />
);

const InfoContainer = props => (
  <section
    css={{
      display: 'flex',
      width: '100%',
      justifyContent: 'flex-start'
    }}
    {...props}
  />
);

const BarContainer = props => (
  <section
    css={{
      width: '90%',
      margin: '2em 0'
    }}
    {...props}
  />
);

const Title = props => (
  <h4
    css={{
      fontFamily: "'Proxima Nova', 'Lato', sans-serif",
      marginBottom: '1em'
    }}
    {...props}
  />
);

export default Metrics;
