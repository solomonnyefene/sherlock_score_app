import React from 'react';

import BarChart from 'features/activation/containers/bar_chart/bar_chart';
import InfoHeader from 'features/activation/components/details/info_header';

const Metrics = ({ data }) => {
  const { totalAccounts, averageActivation, barData } = data;
  return (
    <div>
      <InfoContainer>
        <InfoHeader label="Accounts" info={totalAccounts} />
        <InfoHeader label="Average Activation" info={averageActivation} />
      </InfoContainer>
      <Title>Activation distribution</Title>
      <BarContainer>
        <BarChart criteria={barData} />
      </BarContainer>
    </div>
  );
};

const InfoContainer = props => (
  <section
    css={{
      display: 'flex',
      justifyContent: 'flex-start'
    }}
    {...props}
  />
);

const BarContainer = props => (
  <section
    css={{
      height: '600px'
    }}
    {...props}
  />
);

const Title = props => (
  <h4
    css={{
      fontFamily: "'Proxima Nova', 'Lato', sans-serif",
      margin: '3em 0 0 0',
    }}
    {...props}
  />
);

export default Metrics;
