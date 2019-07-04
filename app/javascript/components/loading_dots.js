import React from 'react';
import classnames from 'classnames';

import styles from 'components/loading_dots.module.scss';

export default ({ small = false }) => {
  const dotClasses = classnames(styles.dot, {
    [styles.small]: small,
  });

  return (
    <div className={styles.container}>
      <div className={dotClasses}></div>
      <div className={dotClasses}></div>
      <div className={dotClasses}></div>
      <div className={dotClasses}></div>
    </div>
  );
};
