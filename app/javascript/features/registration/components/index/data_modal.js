import React from 'react';

import SherlockLogo from '../../../../../assets/images/sherlock_horizontal.png';
import styles from './data_modal.module.scss';
import Popup from 'components/popup';
import Button from 'components/core/new_button';
import Progress from 'features/registration/components/shared/progress';

export default ({ open }) => (
  <Popup open={open}>
    <div className={styles.container}>
      <div className={styles.logoContainer}>
        <img src={SherlockLogo} className={styles.logo} />
      </div>
      <div className={styles.title}>
        <h3>Elementary, my good friend.</h3>
        <h1>Welcome to Sherlock!</h1>
      </div>
      <Button
        onClick={() => window.location.reload()}
        className={styles.button}
      >
        Continue to data integration
      </Button>
      <div className={styles.description}>
        <p>
          You'll need to integrate with a data source before you can use
          Sherlock.
        </p>
        <p>Indeed, it's how we score users and accounts.</p>
        <div className={styles.separator} />
        <p>
          Not ready to integrate? Very well. You can return later.
          <b> We always save your progress.</b>
        </p>
      </div>
      <Progress currentStep={4} stepsLength={5} />
    </div>
  </Popup>
);
