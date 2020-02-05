import EmptyHeader from 'components/layout/empty_header';
import PlansTab from 'my_account/views/plans_tab';
import React from 'react';
import styles from 'my_account/views/tabs.module.scss';

const Paywall = ({ account, subscription }) => (
  <div>
    <EmptyHeader />
    <div className={styles.container}>
      <div className={styles.center}>
        <h2 className={styles.header}>Wow! That trial went by fast!</h2>
        <p>Here are some plans to get you back in the game:</p>
      </div>
    </div>
    <PlansTab account={account} headerless subscription={subscription} />
  </div>
);

export default Paywall;
