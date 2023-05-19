import React from 'react';
import PropTypes from 'prop-types';
import { clone } from 'underscore';

import styles from './text_input.module.scss';
import Keycodes from './../../util/keycodes';

export default class TextInput extends React.Component {
  static propTypes = {
    type: PropTypes.string,
    loading: PropTypes.bool
  };

  static defaultProps = {
    type: 'text',
    loading: false
  };

  focus() {
    this._input.focus();
  }

  getInput() {
    return this._input;
  }

  _getValue() {
    return this._input.value;
  }

  _onChange = () => {
    const { onChange } = this.props;
    onChange && onChange(this._getValue());
  };

  _onBlur = () => {
    const { onBlur } = this.props;
    const value = this._getValue();
    onBlur && onBlur(value);
  };

  _onFocus = () => {
    const { onFocus } = this.props;
    const value = this._getValue();
    onFocus && onFocus(value);
  };

  _onKeyDown = event => {
    const { onSubmit, onKeyDown } = this.props;

    switch (event.keyCode) {
      case Keycodes.ENTER:
        onSubmit && onSubmit(this._getValue());
        break;
    }

    onKeyDown && onKeyDown(event);
  };

  render() {
    const { multiline, rows, loading } = this.props;
    const Input = multiline || rows ? 'textarea' : 'input';
    const props = clone(this.props);
    delete props.loading;
    delete props.inline;

    if (Input === 'textarea') {
      delete props.type;
    }

    return (
      <React.Fragment>
        <Input
          {...props}
          data-testid="input"
          ref={component => (this._input = component)}
          onChange={this._onChange}
          onBlur={this._onBlur}
          onFocus={this._onFocus}
          onKeyDown={this._onKeyDown}
        />
        {loading && (
          <span className={styles.spinner}>
            <span className="fa fa-circle-notch fa-spin" />
          </span>
        )}
      </React.Fragment>
    );
  }
}
