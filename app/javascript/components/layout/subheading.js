import React from 'react';
import styles from './subheading.module.scss';

const Subheading = ({ children }) => (
  <div className={ styles.container }>
    { children }
  </div>
);

export default Subheading;
