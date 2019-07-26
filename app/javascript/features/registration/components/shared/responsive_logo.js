import React from 'react';
import styles from './responsive_logo.module.scss';

export default ({ image }) => (
  <div className={styles.logoContainer}>
    <img src={image} className={styles.horizontalLogo} />
  </div>
);
