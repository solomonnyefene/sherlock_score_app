import React from 'react';
import styles from './label.module.scss';

export default props => (
  <p className={styles.label}>
    { props.children }
  </p>
);
