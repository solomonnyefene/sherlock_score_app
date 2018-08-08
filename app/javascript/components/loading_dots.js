import React from 'react';
import styles from 'components/loading_dots.scss';

export default () => (
  <div className={styles.container}>
    <div className={styles.dot}></div>
    <div className={styles.dot}></div>
    <div className={styles.dot}></div>
    <div className={styles.dot}></div>
  </div>
);
