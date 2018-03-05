import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { injectStripe, CardElement } from 'react-stripe-elements';

class CheckoutForm extends Component {
  static propTypes = {
    stripe: PropTypes.object.isRequired,
    onSubmit: PropTypes.func
  };

  static contextTypes = {
    user: PropTypes.shape({
      name: PropTypes.string,
      email: PropTypes.string
    }).isRequired
  };

  _onSubmit () {
    const { stripe, onSubmit } = this.props;
    const { user: { name, email } } = this.context;

    stripe.createToken({ name, email }).then(({ token }) => onSubmit(token));
  }

  render () {
    return (
      <form onSubmit={() => this._onSubmit()}>
        <CardElement />
      </form>
    );
  }
}

export default injectStripe(CheckoutForm);
