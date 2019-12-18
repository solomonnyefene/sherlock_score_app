import React, { useState } from 'react';
import cx from 'classnames';

import ConnectSegmentButton from 'components/connect_segment_button';
import Progress from 'features/registration/components/shared/progress';
import SegmentSherlock from '../../../../../assets/images/segment_sherlock.png';
import Subheading from 'components/subheading';
import Title from 'components/title';
import styles from './segment_connect_box.module.scss';

export default ({ apiKey, containerClassName = '' }) => {
  const [collapsed, setCollapsed] = useState('api');
  const containerClasses = cx(styles.container, containerClassName);
  const firstBoxClasses = cx(styles.box, {
    [styles.collapsed]: collapsed === 'segment'
  });
  const secondBoxClasses = cx(styles.box, styles.hide, {
    [styles.collapsed]: collapsed === 'api'
  });

  return (
    <div className={containerClasses}>
      <div className={firstBoxClasses}>
        {collapsed === 'segment' ? (
          <div className={styles.overlay} onClick={() => setCollapsed('api')}>
            <img src={SegmentSherlock} className={styles.vertical} />
          </div>
        ) : (
          <>
            <div className={styles.headerImage}>
              <img src={SegmentSherlock} />
            </div>
            <div className={styles.info}>
              <Subheading>It's simplicity itself!</Subheading>
              <Title>
                Enable Segment & select the data source you'd like to use
              </Title>
            </div>
            <ConnectWithSegment />
            <div
              className={styles.link}
              onClick={() => setCollapsed('segment')}
            >
              or integrate via our API
            </div>
            <Progress currentStep={5} stepsLength={5} />
          </>
        )}
      </div>
      <div className={secondBoxClasses}>
        {collapsed === 'api' ? (
          <div
            className={styles.overlay}
            onClick={() => setCollapsed('segment')}
          >
            <div className={cx(styles.info, styles.vertical)}>
              <Title>Connect using an API</Title>
            </div>
          </div>
        ) : (
          <>
            <div className={styles.info}>
              <Subheading>Very well, another option!</Subheading>
              <Title>Connect using an API</Title>
            </div>
            <div className={styles.info}>
              <h2>{`API key: ${apiKey}`}</h2>
              <a
                target="_blank"
                className={styles.button}
                href="https://developers.sherlockscore.com/docs"
              >
                Read our API docs
              </a>
            </div>
            <a
              target="_blank"
              className={styles.link}
              href="mailto:support@sherlockscore.com"
            >
              Need support?
            </a>
          </>
        )}
      </div>
    </div>
  );
};

const ConnectWithSegment = () => {
  const token = document
    .querySelector('[name=csrf-token]')
    .getAttribute('content');
  return (
    <form action="/destinations/auth/segment" method="post">
      <input type="hidden" name="authenticity_token" value={token} />
      <button
        css={{
          backgroundColor: 'green',
          border: 0,
          borderRadius: 8,
          color: '#fff',
          cursor: 'pointer',
          fontSize: '1.1rem',
          padding: '10px 20px'
        }}
      >
        Connect with Segment
      </button>
    </form>
  );
};
