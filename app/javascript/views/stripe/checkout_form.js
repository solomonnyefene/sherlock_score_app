import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { injectStripe } from 'react-stripe-elements';
import CheckoutFormField from './checkout_form_field';
import CheckoutCardField from './checkout_card_field';

import styles from './checkout_form.module.scss';

class CheckoutForm extends Component {
  state = {
    discount: null,
    loading: false
  };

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

  _onSubmit (e) {
    e.preventDefault();
    const { stripe, onSubmit } = this.props;
    const { discount } = this.state;
    const { name, email } = this.context.user;

    this.setState({ loading: true }, () => {
      stripe.createToken({ name, email }).then(({ token }) => {
        onSubmit(token, discount)
      });
    });
  }

  render () {
    const { loading } = this.state;

    return (
      <div className={styles.container}>
        <form className={styles.form} onSubmit={e => this._onSubmit(e)}>
          <h1>Credit Card</h1>
          <CheckoutFormField
            name="cardholder-name"
            placeholder="Jane Doe"
            label="Name"
          />
          <CheckoutFormField
            name="coupon"
            placeholder="BOGO"
            label="Discount Code"
            onChange={discount => this.setState({ discount })}
          />
          <CheckoutCardField />
          <input
            className={styles.checkoutButton}
            type="submit"
            value={loading ? 'Submitting…' : 'Subscribe'}
            disabled={loading}
          />
        </form>
      </div>
    );
  }
}

export default injectStripe(CheckoutForm);
