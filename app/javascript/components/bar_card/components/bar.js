import React from 'react';

import styles from './bar.module.scss'

const Bar = ({ width }) => (
  <div
    className={styles.container}
  >
    <div
      className={styles.bar}
      style={{ width }}
    />
  </div>
);

export default Bar
