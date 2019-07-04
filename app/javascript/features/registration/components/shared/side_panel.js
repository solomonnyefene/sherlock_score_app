import React from 'react';
import styles from './side_panel.module.scss';

export default props => (
  <div className={styles.sidePanel}>
    { props.children }
  </div>
);
