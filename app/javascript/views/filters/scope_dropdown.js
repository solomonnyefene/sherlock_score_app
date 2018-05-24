import PropTypes from 'prop-types';
import React, { Component } from 'react';
import PopupButton from 'components/core/popup_button';

import styles from './scope_dropdown.scss';

const LINGO = {
  "user": "a User Segment",
  "account": "an Account Segment"
}

class ScopeDropdown extends Component {
  _renderTitle () {
    return (
      <div className={styles.button}>
        { LINGO[this.props.scope] }
      </div>
    );
  }

  _onAccountClick = () => {
    this.props.onChange("account")
  }

  _onUserClick = () => {
    this.props.onChange("user")
  }

  render () {
    const { allowedAccounts } = this.props
    return (
      <PopupButton
        className={styles.dropdown}
        title={this._renderTitle()}
        ref={component => this._popup = component}
        buttonProps={{ theme: 'link' }}
        width={styles.popup}
      >
        <div className={styles.popupContainer}>
          <ul className={styles.links}>
            <li onClick={this._onUserClick} className={styles.link}>
              { LINGO["user"] }
            </li>
            { allowedAccounts &&
              <li onClick={this._onAccountClick} className={styles.link}>
              { LINGO["account"] }
              </li> }
          </ul>
        </div>
      </PopupButton>
    );
  }
}

export default ScopeDropdown;
