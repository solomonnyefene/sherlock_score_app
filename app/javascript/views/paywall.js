import React, { Component } from 'react';
import EmptyHeader from 'components/layout/empty_header';
import Footer from 'components/layout/footer';
import PlansTab from 'my_account/views/plans_tab';
import styles from 'my_account/views/tabs.module.scss';

class Paywall extends Component {
  render() {
    return (
      <div>
        <EmptyHeader />
        <div className={styles.container}>
          <div className={styles.center}>
            <h2 className={styles.header}>Wow! That trial went by fast!</h2>
            <p>Here are some plans to get you back in the game:</p>
          </div>
        </div>
        <PlansTab headerless />
      </div>
    );
  }
}

export default Paywall;
