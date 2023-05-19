import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { noop } from 'underscore';
import classNames from 'classnames';

class Radio extends Component {
  static propTypes = {
    name: PropTypes.string,
    value: PropTypes.string,
    currentValue: PropTypes.string,
    className: PropTypes.string,
    onChange: PropTypes.func,
    disabled: PropTypes.bool
  };

  static defaultProps = {
    onChange: noop
  };

  _onChange() {
    const { onChange, value } = this.props;

    onChange(value);
  }

  render() {
    const {
      className,
      disabled,
      name,
      value,
      currentValue,
      children
    } = this.props;
    const classes = {};

    if (className) {
      classes[className] = true;
    }

    return (
      <label className={classNames(classes)}>
        <input
          type="radio"
          data-testid="input"
          disabled={!!disabled}
          name={name}
          value={value}
          checked={value === currentValue}
          onChange={() => this._onChange()}
        />
        {children}
      </label>
    );
  }
}

export default Radio;
