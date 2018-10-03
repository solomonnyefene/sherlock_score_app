import React from 'react';
import classNames from 'classnames';

import styles from './card.scss';

export default ({ className, children }) => (
  <div className={classNames(styles.card, className)}>
    {children}
  </div>
);
