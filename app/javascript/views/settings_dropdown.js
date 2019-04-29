import PropTypes from "prop-types";
import React, { Component } from "react";
import { Link } from "react-router-dom";
import PopupButton from "components/core/popup_button";
import Avatar from "components/avatar";
import Select from "components/select";

import styles from "./settings_dropdown.scss";

class SettingsDropdown extends Component {
  static contextTypes = {
    user: PropTypes.shape({
      id: PropTypes.number.isRequired,
      email: PropTypes.string.isRequired,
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

    const popupProps = {
      style: {
        width: "auto",
        margin: "0 -75px"
      }
    };

    const Profile = () => (
      <div className={styles.user}>
        <p className={styles.name}>{name}</p>
        <p className={styles.email}>{email}</p>
      </div>
    );

    const actions = [
      {
        children: "My account",
        to: "/my-account"
      },
      {
        children: "Support Docs",
        target: "_blank",
        to: "https://intercom.help/sherlockscore"
      },
      {
        children: "Settings",
        to: "/settings"
      },
      {
        children: "Log out",
        to: "/logout"
      }
    ];

    return (
      <div className={styles.container}>
        <Select
          dropdownHeader={<Profile />}
          key="Score Profiles"
          dropdownLabel={this._renderTitle()}
          dropdownArrowColor="#fff"
          actions={actions}
          openLeft={true}
        />
      </div>
    );
  }
}

export default SettingsDropdown;
