import PropTypes from 'prop-types';
import React, { Component } from 'react';
import BaseModal from './base_modal';
import { Elements } from 'react-stripe-elements';
import CheckoutForm from 'views/stripe/checkout_form';
import styles from './modal.module.scss';

class StripeModal extends Component {
  static propTypes = {
    onClose: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired
  };

  render() {
    const { onSubmit, onClose } = this.props;

    return (
      <BaseModal>
        <Elements>
          <div>
            <div onClick={onClose} className={styles.screen} />
            <div className={styles.modal}>
              <button onClick={onClose} className={styles.close}>
                <i className="fas fa-times" />
              </button>
              <CheckoutForm onSubmit={onSubmit} />
            </div>
          </div>
        </Elements>
      </BaseModal>
    );
  }
}

export default StripeModal;
