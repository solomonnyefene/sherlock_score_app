import React, { Fragment } from 'react';
import cx from 'classnames';

import SegmentSherlock from '../../../../../assets/images/segment_sherlock.png';
import styles from './segment_connect_box.module.scss';
import ConnectSegmentButton from 'components/connect_segment_button';
import Progress from 'features/registration/components/shared/progress';

export default ({ apiKey, collapsed, setCollapsed, containerClassName = '' }) => {
  const containerClasses = cx(styles.container, containerClassName);
  const firstBoxClasses = cx(styles.box, { [styles.collapsed]: collapsed === 'segment' });
  const secondBoxClasses = cx(styles.box, styles.hide, { [styles.collapsed]: collapsed === 'api' });

  return (
    <div className={containerClasses}>
      <div className={firstBoxClasses}>
        {collapsed === 'segment'
          ? (
            <div
              className={styles.overlay}
              onClick={() => setCollapsed('api')}
            >
              <img
                src={SegmentSherlock}
                className={styles.vertical}
              />
            </div>
          ) : (
            <Fragment>
              <div className={styles.headerImage}>
                <img src={SegmentSherlock} />
              </div>
              <p className={styles.info}>
                <h3>It's simplicity itself!</h3>
                <h1>Enable Segment & select the data source you'd like to use</h1>
              </p>
              <ConnectSegmentButton apiKey={apiKey} />
              <div
                className={styles.link}
                onClick={() => setCollapsed('segment')}
              >
                or integrate via our API
              </div>
              <Progress
                currentStep={5}
                stepsLength={5}
              />
            </Fragment>
          )
        }
      </div>
      <div className={secondBoxClasses}>
        {collapsed === 'api'
          ? (
            <div
              className={styles.overlay}
              onClick={() => setCollapsed('segment')}
            >
              <p className={cx(styles.info, styles.vertical)}>
                <h1>Connect using an API</h1>
              </p>
            </div>
          ) : (
            <Fragment>
              <p className={styles.info}>
                <h3>Very well, another option!</h3>
                <h1>Connect using an API</h1>
              </p>
              <p className={styles.info}>
                <h2>{`API key: ${apiKey}`}</h2>
                <a
                  target="_blank"
                  className={styles.button}
                  href="https://developers.sherlockscore.com/docs"
                >
                  Read our API docs
                </a>
              </p>
              <a
                target="_blank"
                className={styles.link}
                href="mailto:support@sherlockscore.com"
              >
                Need support?
              </a>
            </Fragment>
          )
        }
      </div>
    </div>
  );
};
