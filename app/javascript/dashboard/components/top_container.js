import React, { Component } from 'react';
import classNames from 'classnames';

import styles from './top_container.scss';
import TopUsers from './top_users';
import TopAccounts from './top_accounts';


class TopContainer extends Component {
  render () {
    return (
      <div className={classNames(styles.topContainer)}>
        <TopUsers />
        <TopAccounts />
      </div>
    );
  }
}

export default TopContainer;
