import PropTypes from 'prop-types';
import React, { Component } from 'react';

import Avatar from 'components/avatar';
import Select from 'components/select';
import styles from './settings_dropdown.module.scss';

class SettingsDropdown extends Component {
  static contextTypes = {
    user: PropTypes.shape({
      email: PropTypes.string.isRequired,
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired
    }).isRequired
  };

  _renderTitle() {
    const {
      user: { email, name }
    } = this.context;

    return (
      <div className={styles.button}>
        <Avatar className={styles.avatar} email={email} />
        <p className={styles.buttonName}>{name}</p>
      </div>
    );
  }

  render() {
    const {
      user: { email, name }
    } = this.context;

    const Profile = () => (
      <div className={styles.user}>
        <p className={styles.name}>{name}</p>
        <p className={styles.email}>{email}</p>
      </div>
    );

    const actions = [
      {
        children: 'My account',
        to: '/my-account'
      },
      {
        children: 'Support Docs',
        target: '_blank',
        href: 'https://support.sherlockscore.com'
      },
      {
        children: 'Settings',
        to: '/settings'
      },
      {
        children: 'Log out',
        href: `https://${
          process.env.AUTH0_DOMAIN
        }/v2/logout?returnTo=${encodeURIComponent(
          process.env.APP_ROOT + '/logout'
        )}`
      }
    ];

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
