import React from 'react';
import PropTypes from 'prop-types';

const InfoHeader = ({ label, info, ...rest }) => (
  <Container {...rest}>
    <Label>{label}</Label>
    <Info>{info}</Info>
  </Container>
);

InfoHeader.propTypes = {
  label: PropTypes.string.isRequired,
  info: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired
};

const Container = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '2em 0',
      width: '280px',
      borderColor: '#dddddd',
      borderWidth: '1px',
      borderStyle: 'solid'
    }}
    {...props}
  />
);
const Label = props => (
  <h5
    css={{
      fontFamily: "'Proxima Nova', 'Lato', sans-serif",
      fontSize: '18px',
      fontWeight: 'normal',
      margin: 0
    }}
    {...props}
  />
);

const Info = props => (
  <span
    css={{
      fontFamily: "'Proxima Nova', 'Lato', sans-serif",
      fontSize: '40px',
      fontWeight: 'bold',
      marginTop: '15px'
    }}
    {...props}
  />
);

export default InfoHeader;
