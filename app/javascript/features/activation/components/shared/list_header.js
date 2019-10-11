import React from 'react';
import PropTypes from 'prop-types';

const ListHeader = ({ scope, children }) => {
  const label = scope === 'account' ? 'accounts' : 'users';

  return (
    <Container>
      <span>Only show {label} who match</span>
      <Select>{children}</Select>
      <span> of the following.</span>
    </Container>
  );
};

const Container = props => (
  <span
    css={{
      padding: '25px 0',
      fontFamily: '"Proxima Nova", "Lato", sans-serif'
    }}
    {...props}
  />
);

const Select = props => (
  <span
    css={{ display: 'inline-block', width: '85px', margin: '0 5px' }}
    {...props}
  />
);

ListHeader.propTypes = {
  children: PropTypes.node
};

ListHeader.defaultProps = {
  children: null
};

export default ListHeader;
