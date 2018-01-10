import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';

import Popup  from './popup';
import Button from './new_button';
import Icon from 'material-icons-react';
import styles from './popup_button.scss';

class PopupButton extends Component {
  static displayName = 'PopupButton';

  static propTypes = {
    useStyles: PropTypes.bool,
    buttonClass: PropTypes.func.isRequired,
    disabled: PropTypes.bool,
    color: PropTypes.string,
    width: PropTypes.string,
    onPopupStateChanged: PropTypes.func
  };

  static defaultProps = {
    useStyles: true,
    buttonClass: Button,
    color: 'blue',
    width: 'min',
    icon: true
  };

  state = {
    open: false
  };

  _getClasses (className) {
    const { color, width, disabled } = this.props;

    return classNames({
      [className]: true,
      [color]: true,
      [width]: true,
      disabled: disabled
    });
  }

  _togglePopup (event) {
    const { open } = this.state;
    this.popup.toggle(event);
    event.stopPropagation();

    if (open){
      document.body.classList.remove("noscroll");
    } else {
      document.body.classList.add("noscroll");
    }
  }

  _popupStateChanged (open) {
    const { onPopupStateChanged } = this.props;

    this.button.setOpenState && this.button.setOpenState(open);

    this.setState({ open });

    onPopupStateChanged && onPopupStateChanged(open);
  }

  open () {
    this.popup.open();
    document.body.classList.add("noscroll");
  }

  close () {
    this.popup.close();
    document.body.classList.remove("noscroll");
  }

  render () {
    const {
      buttonClass, useStyles, className, title, disabled, popupProps,
      buttonProps, children, icon
    } = this.props;

    const { open } = this.state;

    const ButtonClass = buttonClass;

    const buttonClasses = useStyles ?
      this._getClasses('button focus--anchor') :
      'popup-button--override focus--anchor';

    const popupClasses = {
      'popup-button': true,
      'popup-button-open': open,
      'popup-button-disabled': disabled,
      [className]: !!className
    };

    const popupIconClasses = {
      'popup-icon': true,
      [styles.popupIcon]: true
    };

    return (
      <div className={classNames(popupClasses)}>
        <ButtonClass
          className={buttonClasses}
          disabled={disabled}
          {...buttonProps}
          ref={component => this.button = component}
          onClick={event => !disabled && this._togglePopup(event)}
        >
          <div className={styles.buttonContent}>
            {title}
            {icon && (
              <Icon className={classNames(popupIconClasses)} icon='arrow_drop_down' />
            )}
          </div>
        </ButtonClass>
        <div className={this._getClasses('popup-container')}>
          <Popup
            {...popupProps}
            ref={component => this.popup = component}
            onStateChanged={openValue => this._popupStateChanged(openValue)}>
            {children}
          </Popup>
        </div>
      </div>
    );
  }
}

export default PopupButton;
