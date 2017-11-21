import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { identity, isNumber } from 'underscore';
import { numeric } from 'util/format';

import styles from './numerical_change_indicator.scss';

class NumericalChangeIndicator extends Component {
  static defaultProps = {
    formatter: numeric,
    wrapper: identity
  }

  static propTypes = {
    formatter: PropTypes.func.isRequired,
    wrapper: PropTypes.func.isRequired,
    value: PropTypes.number.isRequired,
    totalChange: PropTypes.number
  };

  _renderSign () {
    const { value } = this.props;
    return value >= 0 ? '+' : '-';
  }

  _getAbsoluteValue () {
    return Math.abs(this.props.value);
  }

  _renderTotalChange () {
    if (this.props.totalChange !== undefined) {
      return (
        <span> ({numeric(Math.abs(this.props.totalChange))})</span>
      );
    }
  }

  _renderValue () {
    const { formatter, value } = this.props;
    if (isNumber(value)) {
      return formatter(this._getAbsoluteValue());
    }
    return formatter(value);
  }

  _getClass () {
    switch (this._renderSign()) {
      case '+':
        return styles.greaterThan;
      case '-':
        return styles.lessThan;
      default:
        return styles.default;
    }
  }

  _renderContent () {
    return this.props.wrapper(
      <span>
        <span className={styles.icon}>
          {this._renderSign()}
        </span>
        {this._renderValue()}
        {this._renderTotalChange()}
      </span>
    );
  }

  render () {
    return (
      <span className={this._getClass()}>
        {this._renderContent()}
      </span>
    );
  }
}

export default NumericalChangeIndicator;
