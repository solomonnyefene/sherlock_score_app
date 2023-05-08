import PropTypes from 'prop-types';
import React, { Component } from 'react';

import Avatar from 'components/avatar';
import Select from 'components/select';
import styles from './settings_dropdown.module.scss';
import { UserContext } from '../lib/context';

class SettingsDropdown extends Component {
  static contextType = UserContext;

  _renderTitle() {
    const { email, name } = this.context;

    return (
      <div className={styles.button}>
        <Avatar className={styles.avatar} email={email} />
        <p className={styles.buttonName}>{name}</p>
      </div>
    );
  }

  render() {
    const { email, name, features } = this.context;

    const Profile = () => (
      <div className={styles.user}>
        <p className={styles.name}>{name}</p>
        <p className={styles.email}>{email}</p>
      </div>
    );

    const actions = [
      {
        children: 'My account',
        to: '/my-account',
      },
      {
        children: 'Sherlock Settings',
        to: '/sherlock-settings/accounts',
      },
      {
        children: 'Support Docs',
        target: '_blank',
        href: 'https://support.sherlockscore.com',
      },
      {
        children: 'Log out',
        href: `https://${
          window.Score.auth0_domain
        }/v2/logout?returnTo=${encodeURIComponent(
          window.Score.app_root + '/logout'
        )}`,
      },
    ].filter(Boolean);

    return (
      <div className={styles.container}>
        <Select
          actions={actions}
          dropdownArrowColor="#fff"
          dropdownHeader={<Profile />}
          dropdownLabel={this._renderTitle()}
          key="Score Profiles"
          openLeft={true}
        />
      </div>
    );
  }
}

export default SettingsDropdown;
