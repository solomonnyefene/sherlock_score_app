import React from 'react';
import PropTypes from 'prop-types';

import StoreProvider from './providers/store';

const Provider = ({ children, }) => (
  <StoreProvider>
    {children}
  </StoreProvider>
);

Provider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default Provider;
