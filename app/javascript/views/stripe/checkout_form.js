import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { injectStripe, CardElement } from 'react-stripe-elements';

class CheckoutForm extends Component {
  static propTypes = {
    stripe: PropTypes.object.isRequired,
    onSubmit: PropTypes.func
  };

  _onSubmit () {
    const { stripe, onSubmit } = this.props;

    stripe.createToken({ name: 'Blobbert McBlobbertson' }).then(({ token }) => {
      onSubmit(token);
    });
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
