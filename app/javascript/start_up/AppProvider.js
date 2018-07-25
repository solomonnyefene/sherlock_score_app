import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { StripeProvider } from 'react-stripe-elements';
import { ApolloProvider } from 'react-apollo';
import StoreProvider from './providers/store';

class AppProvider extends Component {
  static propTypes = {
    children: PropTypes.node.isRequired,
    stripeApiKey: PropTypes.string.isRequired,
    apollo: PropTypes.object.isRequired,
  };

  static childContextTypes = {
    product: PropTypes.object,
    user: PropTypes.object,
    account: PropTypes.object,
    subscription: PropTypes.object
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
    const { children, apollo } = this.props;
    const { stripe } = this.state;

    return (
      <StoreProvider>
        <StripeProvider stripe={stripe}>
          <ApolloProvider client={apollo}>
            {children}
          </ApolloProvider>
        </StripeProvider>
      </StoreProvider>
    );
  }
}

export default AppProvider;
