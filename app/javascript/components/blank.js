import React, { Component } from 'react';

import styles from './blank.scss';
import ConnectSegmentLoading from 'components/connect_segment_loading';

export default class Blank extends Component {
  render () {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <h1>Welcome to Sherlock!</h1>
          <div className={styles.content}>
              <p className={styles.message}>
                We're collecting and processing your events from Segment at the moment.
                This may take up to 24 hours - we'll ping you by email once it's ready!
              </p>
              <ConnectSegmentLoading />
              <p className={styles.message}>
                Once we're done collecting your events, you can set up your first scoring profile!
                In the meantime, here are some resources:
              </p>
          </div>
        </div>
      </div>
    );
  };
};
