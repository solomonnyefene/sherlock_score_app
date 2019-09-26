import PropTypes from 'prop-types';
import classnames from 'classnames';
import { noop } from 'underscore';
import React, { Component } from 'react';

import styles from './checkout_form_field.module.scss';

class CheckoutFormField extends Component {
  static propTypes = {
    name: PropTypes.string,
    type: PropTypes.string,
    placeholder: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    onChange: PropTypes.func
  };

  static defaultProps = {
    onChange: noop
  };

  state = {
    isFocused: false,
    value: ''
  };

  _onChange(value) {
    const { onChange } = this.props;

    onChange(value);
    this.setState({ value });
  }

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
        <input
          name={name}
          type={type}
          value={value}
          className={classes}
          placeholder={placeholder}
          onFocus={() => this.setState({ isFocused: true })}
          onBlur={() => this.setState({ isFocused: false })}
          onChange={e => this._onChange(e.target.value)}
        />
        <span>
          <span>{label}</span>
        </span>
      </label>
    );
  }
}

export default CheckoutFormField;
