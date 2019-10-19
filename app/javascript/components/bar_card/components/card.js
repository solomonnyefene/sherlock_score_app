import React from 'react';
import PropTypes from 'prop-types';

import Bar from './bar';
import Body from 'components/body';
import Humanize from 'features/humanize/containers/humanize';

const Card = ({ data: { percentage, info }, scope }) => (
  <Container>
    <InfoContainer>
      <Humanize scope={scope} type="operand" value={info} />
      <PercentageContainer>
        <Percentage>{percentage}</Percentage>
        <PercentageText>Passed</PercentageText>
      </PercentageContainer>
    </InfoContainer>
    <Bar width={percentage} />
  </Container>
);

const Container = props => (
  <div
    css={{
      backgroundColor: '#f6f6f6',
      borderRadius: 5,
      display: 'flex',
      flexDirection: 'column',
      marginBottom: '1rem',
      padding: '1rem'
    }}
    {...props}
  />
);

const InfoContainer = props => (
  <div
    css={{
      alignItems: 'center',
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: '1rem'
    }}
    {...props}
  />
);

const PercentageContainer = props => (
  <div
    css={{
      alignItems: 'center',
      display: 'flex',
      flexDirection: 'column'
    }}
    {...props}
  />
);

const Percentage = props => (
  <Body
    bold
    css={{
      color: '#26c499',
      fontSize: '1.8rem',
      marginBottom: '0.2rem'
    }}
    {...props}
  />
);

const PercentageText = props => (
  <Body
    css={{
      fontSize: '1.15rem'
    }}
    {...props}
  />
);

Card.propTypes = {
  data: PropTypes.objectOf(
    PropTypes.shape({
      percentage: PropTypes.string,
      info: PropTypes.object
    })
  ).isRequired
};

export default Card;
