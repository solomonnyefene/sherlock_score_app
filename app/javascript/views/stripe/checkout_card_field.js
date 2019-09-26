import PropTypes from 'prop-types';
import classnames from 'classnames';
import React, { Component } from 'react';
import { CardElement } from 'react-stripe-elements';

import styles from './checkout_form_field.module.scss';

class CheckoutCardField extends Component {
  static propTypes = {
    name: PropTypes.string,
    type: PropTypes.string,
    placeholder: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired
  };

  state = {
    isFocused: false,
    value: ''
  };

  render() {
    const { name, type, placeholder, label } = this.props;
    const { isFocused, value } = this.state;
    const classes = classnames({
      [styles.field]: true,
      [styles.isFocused]: isFocused,
      [styles.isEmpty]: value.length === 0
    });

    return (
      <label className={styles.label}>
        <CardElement
          onFocus={() => this.setState({ isFocused: true })}
          onBlur={() => this.setState({ isFocused: false })}
          onChange={e => this.setState({ value: '***********' })}
          className={classes}
          style={{
            base: { '::placeholder': { color: '#acacac', fontWeight: 300 } }
          }}
        />
        <span>
          <span>Credit or debit card</span>
        </span>
      </label>
    );
  }
}

export default CheckoutCardField;
