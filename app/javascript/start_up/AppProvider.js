import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { StripeProvider } from 'react-stripe-elements';
import { positions, Provider as AlertProvider } from "react-alert";
import StoreProvider from './providers/store';
import Notification from 'components/notification'

class AppProvider extends Component {
  static propTypes = {
    children: PropTypes.node.isRequired,
    stripeApiKey: PropTypes.string.isRequired,
  };

  static childContextTypes = {
    product: PropTypes.object,
    user: PropTypes.object,
    account: PropTypes.object,
    subscription: PropTypes.object,
  };

  state = {
    stripe: null,
  };

  componentDidMount () {
    const { stripeApiKey } = this.props;

    if (window.Stripe) {
      this._setStripe();
    } else {
      document.querySelector('#stripe-js').addEventListener('load', () => this._setStripe());
    }
  }

  getChildContext () {
    const { product, user, account, subscription } = this.props;

    return { product, user, account, subscription };
  }

  _setStripe () {
    const { stripeApiKey } = this.props;
    const stripe = window.Stripe(stripeApiKey);

    this.setState({ stripe });
  }

  render () {
    const { children } = this.props;
    const { stripe } = this.state;

    const options = {
      timeout: 3000,
      position: positions.BOTTOM_CENTER
    };

    return (
      <StoreProvider>
        <StripeProvider stripe={stripe}>
          <AlertProvider template={Notification.AlertTemplate} {...options}>
            {children}
          </AlertProvider>
        </StripeProvider>
      </StoreProvider>
    );
  }
}

export default AppProvider;
