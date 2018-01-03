import React  from 'react';
import createReactClass from 'create-react-class'
import { clone } from 'underscore';
import Keycodes from 'util/keycodes';

const TextInput = createReactClass({
  getDefaultProps: function () {
    return {
      type: 'text'
    };
  },

  focus () {
    this._input.focus();
  },

  getInput () {
    return this._input;
  },

  _getValue: function () {
    return this._input.value;
  },

  _onChange: function () {
    const { onChange } = this.props;
    onChange && onChange(this._getValue());
  },

  _onBlur: function () {
    const { onBlur } = this.props;
    const value = this._getValue();
    onBlur && onBlur(value);
  },

  _onKeyDown: function (event) {
    const { onSubmit, onKeyDown } = this.props;

    switch (event.keyCode) {
      case Keycodes.ENTER:
        onSubmit && onSubmit(this._getValue());
        break;
    }

    onKeyDown && onKeyDown(event);
  },

  render: function () {
    const { multiline, rows } = this.props;
    const Input = multiline || rows ? 'textarea' : 'input';
    const props = clone(this.props);

    if (Input === 'textarea') {
      delete props.type;
    }

    return (
      <Input
        {...props}
        ref={component => this._input = component}
        onChange={this._onChange}
        onBlur={this._onBlur}
        onKeyDown={this._onKeyDown}
      />
    );
  }
});

export default TextInput;
