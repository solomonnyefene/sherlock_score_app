import PropTypes from 'prop-types';
import React, { Component } from 'react';
import BaseModal from './base_modal';
import { Elements } from 'react-stripe-elements';
import CheckoutForm from 'views/stripe/checkout_form';
import styles from './modal.scss';

class StripeModal extends Component {
  static propTypes = {
    onClose: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired
  };

  render () {
    const { onSubmit } = this.props;

    return (
      <BaseModal>
        <Elements>
          <div className={styles.modal}>
            <h2>Checkout</h2>
            <CheckoutForm onSubmit={onSubmit}/>
          </div>
        </Elements>
      </BaseModal>
    );
  }
}

export default StripeModal;

