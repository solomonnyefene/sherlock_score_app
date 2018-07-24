import React from 'react';
import PropTypes from 'prop-types';
import { Provider, } from 'mobx-react';
import * as stores from 'features/stores';

const StoreProvider = ({ children, }) => (
  <Provider {...stores}>
    {children}
  </Provider>
);

StoreProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default StoreProvider;
