import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { isNull, findWhere } from 'underscore';

import styles from './actions.module.scss';

class Actions extends Component {
  static propTypes = {
    cellData: PropTypes.shape({
      disabled: PropTypes.bool,
      actions: PropTypes.array.isRequired,
      rowData: PropTypes.object.isRequired
    }).isRequired
  };

  state = {
    selected: {
      value: ''
    }
  };

  _handleChange({ target: { value } }) {
    const {
      cellData: { actions, rowData }
    } = this.props;
    const selected = findWhere(actions, { value });

    this.setState({ selected }, () => selected.onChange(rowData));
  }

  _renderAction({ text, value }) {
    return (
      <option key={value} value={value}>
        {text}
      </option>
    );
  }

  _renderPlaceholder(text) {
    return (
      <option value="" disabled hidden>
        {text}
      </option>
    );
  }

  render() {
    const { selected } = this.state;
    const {
      cellData: { actions, disabled, message }
    } = this.props;

    if (disabled && !!message) {
      return <i className={styles.message}>{message}</i>;
    }

    return (
      <select
        data-testid="select"
        disabled={disabled}
        onChange={e => this._handleChange(e)}
        value={selected.value}
      >
        {this._renderPlaceholder('More')}
        {actions.map(this._renderAction)}
      </select>
    );
  }
}

export default Actions;
