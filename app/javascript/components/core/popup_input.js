import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import { noop } from 'underscore';
import Popup  from './popup';
import TextInput from './text_input';

class PopupInput extends Component {
  static displayName = 'PopupInput';

  static propTypes = {
    disabled: PropTypes.bool,
    onPopupStateChanged: PropTypes.func,
    openOnClick: PropTypes.bool,
    onClick: PropTypes.func,
    validityMessage: PropTypes.string,
    pattern: PropTypes.string,
    inline: PropTypes.bool,
    defaultValue: PropTypes.string,
    open: PropTypes.bool,
    closeOnChange: PropTypes.bool
  };

  static defaultProps = {
    onPopupStateChanged: noop,
    onClick: noop,
    onSubmit: noop,
    onChange: noop,
    disabled: false,
    inline: false,
    open: false,
    openOnClick: false,
    closeOnChange: true
  };

  constructor (props) {
    super(props);
    const { defaultValue, open } = props;
    const state = { open };

    if (open) {
      this.open();
    }

    if (defaultValue) {
      state.value = defaultValue;
    }

    this.state = state;
  }

  _onSubmit (event) {
    const { disabled, onSubmit } = this.props;
    const { value = '' } = this._input.getInput();
    event.preventDefault();

    if (disabled || !this._validatePattern(value)) {
      return;
    }

    this._popup.toggle(event);
    event.stopPropagation();
    onSubmit(event, value);
  }

  _validatePattern (value) {
    const { pattern } = this.props;
    const regex = new RegExp(pattern);

    return regex.test(value.trim());
  }

  _popupStateChanged (open) {
    const { onPopupStateChanged } = this.props;

    this.setState({ open });

    onPopupStateChanged && onPopupStateChanged(open);
  }

  open () {
    if (!this._popup) {
      return;
    }

    this._popup.open();
  }

  close () {
    if (!this._popup) {
      return;
    }

    this._popup.close();
  }

  _onClick () {
    const { onClick, openOnClick } = this.props;

    if (openOnClick) {
      this.open();
    }

    onClick();
  }

  _onChange (value) {
    const { onChange, defaultValue, closeOnChange } = this.props;

    closeOnChange && this.close();
    onChange(value);

    if (defaultValue) {
      this.setState({ value });
    }
  }

  render () {
    const { placeholder, className, disabled, children, pattern, validityMessage, inline, defaultValue } = this.props;
    const { open } = this.state;
    const { value } = defaultValue ? this.state : this.props;
    const popupContainerClasses = classNames('popup-container', { disabled });
    const popupClasses = classNames('popup-input', {
      'popup-input-open': open,
      'popup-input-disabled': disabled,
      'kms-inline-block': inline
    });

    return (
      <div className={popupClasses}>
        <form onSubmit={event => this._onSubmit(event)} className="kms-inline">
          <TextInput
            className={className}
            placeholder={placeholder}
            disabled={disabled}
            onChange={value => this._onChange(value)}
            onClick={() => this._onClick()}
            pattern={pattern}
            title={validityMessage}
            ref={component => this._input = component}
            value={defaultValue && value}
            onBlur={() => {setTimeout(() => this.close(), 100)}}
          />
        </form>
        <div className={popupContainerClasses}>
          <Popup
            ref={component => this._popup = component}
            onStateChanged={open => this._popupStateChanged(open)}
          >
            {open && children}
          </Popup>
        </div>
      </div>
    );
  }
}

export default PopupInput;
