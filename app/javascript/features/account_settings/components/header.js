import React from 'react';
import PropTypes from 'prop-types';

import styles from 'features/account_settings/components/header.module.scss';

const INTERCOM_LINK = 'https://intercom.help/sherlockscore/account-based-engagement/my-accounts-tab-isnt-populating-whats-the-deal';

const Header = ({ children }) => {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>
        See a list of your most (and least) engaged accounts
      </h1>
      <p className={styles.instructions}>
        Get started by mapping the properties where your account data is stored.
      </p>
      <p className={styles.instructions}>
        Read more about it <a target="_blank" href={INTERCOM_LINK}>here</a>.
      </p>
      {children}
    </div>
  );
};

Header.propTypes = {

};

Header.defaultProps = {

};

export default Header;
