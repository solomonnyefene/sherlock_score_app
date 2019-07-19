import React from 'react';
import styles from './side_panel.module.scss';

export default ({ children }) => (
  <div className={styles.sidePanel}>
    { children }
  </div>
);
