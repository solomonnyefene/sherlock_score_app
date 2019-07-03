import React from 'react';
import classNames from 'classnames';

import styles from './card.module.scss';

export default ({ className, children }) => (
  <div className={classNames(styles.card, className)}>
    {children}
  </div>
);
