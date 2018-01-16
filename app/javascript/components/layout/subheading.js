import React from 'react';
import styles from './subheading.scss';

const Subheading = ({ children }) => (
  <div className={ styles.container }>
    { children }
  </div>
);

export default Subheading;
