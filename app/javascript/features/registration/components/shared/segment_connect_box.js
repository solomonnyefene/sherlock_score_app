import React from 'react';
import cx from 'classnames';

import SegmentSherlock from '../../../../../assets/images/segment_sherlock.png';
import styles from './segment_connect_box.module.scss';
import ConnectSegmentButton from 'components/connect_segment_button';
import Progress from 'features/registration/components/shared/progress';

export default ({ apiKey, containerClassName = '' }) => {
  return (
    <div className={cx(styles.container, containerClassName)}>
      <div className={styles.box}>
        <div className={styles.headerImage}>
          <img src={SegmentSherlock} />
        </div>
        <p className={styles.info}>
          <h3>It's simplicity itself!</h3>
          <h1>Enable Segment & select the data source you'd like to use</h1>
        </p>
        <ConnectSegmentButton apiKey={apiKey} />
        <Progress
          currentStep={5}
          stepsLength={6}
        />
      </div>
      <div className={styles.box}>
        <p className={styles.info}>
          <h3>Very well, another option!</h3>
          <h1>Connect using an API</h1>
        </p>
      </div>
    </div>
  );
};
