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

    const defaultActions = [
      {
        children: 'My account',
        to: '/my-account',
        active: true
      },
      {
        children: 'Sherlock settings',
        to: '/sherlock-settings/owners',
        active: 'sherlock_settings' in features && features.sherlock_settings
      },
      {
        children: 'Support Docs',
        target: '_blank',
        href: 'https://support.sherlockscore.com',
        active: true
      },
      {
        children: 'Log out',
        href: `https://${
          process.env.AUTH0_DOMAIN
        }/v2/logout?returnTo=${encodeURIComponent(
          process.env.APP_ROOT + '/logout'
        )}`,
        active: true
      }
    ];

    const activeActions = defaultActions.filter(({ active }) => active);

    return (
      <div className={styles.container}>
        <Select
          actions={activeActions}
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
