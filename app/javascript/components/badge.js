import React from 'react';
import classNames from 'classnames';

import styles from './badge.module.scss';

export default ({ className, children }) => (
  <div className={classNames(styles.badge, className)}>
    {children}
  </div>
);
