import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { positions, Provider as AlertProvider } from 'react-alert';

import Notification from 'components/notification';
import StoreProvider from './providers/store';

class AppProvider extends Component {
  static propTypes = {
    children: PropTypes.node.isRequired
  };

  static childContextTypes = {
    account: PropTypes.object,
    product: PropTypes.object,
    subscription: PropTypes.object,
    user: PropTypes.object
  };

  getChildContext() {
    const { account, product, subscription, user } = this.props;

    return { account, product, subscription, user };
  }

  render() {
    const { children } = this.props;

    const options = {
      position: positions.TOP_RIGHT,
      timeout: 3000
    };

    return (
      <React.StrictMode>
        <StoreProvider>
          <AlertProvider template={Notification.AlertTemplate} {...options}>
            {children}
          </AlertProvider>
        </StoreProvider>
      </React.StrictMode>
    );
  }
}

export default AppProvider;
