import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import PopupButton from 'components/core/popup_button';
import Avatar from 'components/avatar';

import styles from './settings_dropdown.scss';

class SettingsDropdown extends Component {
  static contextTypes = {
    user: PropTypes.shape({
      id: PropTypes.number.isRequired,
      email: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired
    }).isRequired
  };

  _renderTitle () {
    const { user: { email, name } } = this.context;

    return (
      <div className={styles.button}>
        <Avatar className={styles.avatar} email={email} />
        <p className={styles.buttonName}>{name}</p>
      </div>
    );
  }

  render () {
    const { user: { email, name } } = this.context;

    return (
      <PopupButton
        className={styles.dropdown}
        title={this._renderTitle()}
        ref={component => this._popup = component}
        buttonProps={{ theme: 'link' }}
        width={styles.popup}
      >
        <div className={styles.popupContainer}>
          <div className={styles.user}>
            <p className={styles.name}>{name}</p>
            <p className={styles.email}>{email}</p>
          </div>
          <ul className={styles.links}>
            <li className={styles.link}>
              <Link to="/my-account">My account</Link>
            </li>
            <li className={styles.link}>
              <a target="_blank" href="https://intercom.help/sherlockscore">Support Docs</a>
            </li>
            <li className={styles.link}>
              <Link to="/account-settings">Settings</Link>
            </li>
            <li className={styles.link}>
              <a href="/logout">Log out</a>
            </li>
          </ul>
        </div>
      </PopupButton>
    );
  }
}

export default SettingsDropdown;
