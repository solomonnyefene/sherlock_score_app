import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { StripeProvider } from 'react-stripe-elements';
import { positions, Provider as AlertProvider } from 'react-alert';

import Notification from 'components/notification';
import StoreProvider from './providers/store';

class AppProvider extends Component {
  static propTypes = {
    children: PropTypes.node.isRequired,
    stripeApiKey: PropTypes.string.isRequired
  };

  static childContextTypes = {
    account: PropTypes.object,
    product: PropTypes.object,
    subscription: PropTypes.object,
    user: PropTypes.object
  };

  state = {
    stripe: null
  };

  componentDidMount() {
    const { stripeApiKey } = this.props;

    if (window.Stripe) {
      this._setStripe(stripeApiKey);
    } else {
      document
        .querySelector('#stripe-js')
        .addEventListener('load', () => this._setStripe(stripeApiKey));
    }
  }

  getChildContext() {
    const { account, product, subscription, user } = this.props;

    return { account, product, subscription, user };
  }

  _setStripe(stripeApiKey) {
    this.setState({ stripe: window.Stripe(stripeApiKey) });
  }

  render() {
    const { children } = this.props;
    const { stripe } = this.state;

    const options = {
      position: positions.TOP_RIGHT,
      timeout: 3000
    };

    return (
      <React.StrictMode>
        <StoreProvider>
          <StripeProvider stripe={stripe}>
            <AlertProvider template={Notification.AlertTemplate} {...options}>
              {children}
            </AlertProvider>
          </StripeProvider>
        </StoreProvider>
      </React.StrictMode>
    );
  }
}

export default AppProvider;
