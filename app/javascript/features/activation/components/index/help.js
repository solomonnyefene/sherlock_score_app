import React from 'react';
import capitalize from 'lodash/capitalize';

import styles from './help.module.scss';
import ActivationItem from 'features/activation/components/shared/activation_item';

const STEPS = [
  true,
  true,
  true,
  false,
];

const renderSteps = (isChecked, index) => {
  const condition = {
    completed: isChecked,
    title: (
      <div
        style={{
          width: '100%',
          margin: '5px 0',
        }}
        className={styles.emptyBar}
      />
    )
  };

  return <ActivationItem key={index} condition={condition} />
};

export default ({ scope }) => {
  return (
    <div className={styles.helpContainer}>
      <div className={styles.title}>
        How it works
      </div>
      <div className={styles.subtitle}>
        {`Each ${scope}'s activation percentage ranges
        from 0-100% based on number of conditions met.`}
      </div>
      <div className={styles.exampleBox}>
        <div className={styles.accountDetails}>
          <div className={styles.avatar} />
          <div className={styles.emptyBar} />
        </div>
        <div className={styles.detailsContainer}>
          <div className={styles.activationContainer}>
            <div className={styles.activation}>
              Activation
              <div
                style={{ width: '50px' }}
                className={styles.emptyBar}
              />
            </div>
            <div className={styles.progress}>
              <div
                style={{ width: '100%' }}
                className={styles.emptyBar}
              >
                <div className={styles.fill} />
              </div>
            </div>
          </div>
          <div className={styles.steps}>
            {
              STEPS.map((isChecked, index) => (
                renderSteps(isChecked, index)
              ))
            }
          </div>
        </div>
      </div>
      <div className={styles.subtitle}>
        {`${capitalize(scope)} activation will appear on each
         ${scope}'s profile and can be sent to your connections.`}
      </div>
    </div>
  );
};
