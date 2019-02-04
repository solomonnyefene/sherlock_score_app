import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';

import styles from './configure_accounts.scss';

export default class ConfigureAccounts extends React.Component {
  static propTypes = {
    className: PropTypes.string,
  };

  render() {
    const { className } = this.props;

    return (
      <div className={classnames(styles.container, className)}>
        <div className={styles.image}>
          image
        </div>
        <div className={styles.title}>
          See your most (and least) engaged accounts
        </div>
        <div className={styles.subtitle}>
          Get started by mapping the properties where your account data is stored.
        </div>
        <div className={styles.accountId}>
          account id
        </div>
        <div className={styles.accountDisplayName}>
          account display name
        </div>
        <div className={styles.save}>
          save btn
        </div>
        <div className={styles.help}>
          (You can change your settings anytime)
        </div>
      </div>
    );
  }
}
