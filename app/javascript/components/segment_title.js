import React from 'react';

import styles from './segment_title.scss';

export default ({ title }) => (
  <div className={styles.titleBar}>
    {title}
  </div>
);
