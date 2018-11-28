import React from 'react';
import isArray from 'lodash/isArray';

import styles from './segment_title.scss';

export default ({ title, actions }) => (
  <div className={styles.titleBar}>
    <div>{title}</div>
    {actions && isArray(actions)
      ? (
        <div className={styles.actionContainer}>
          { actions }
        </div>
      ) : null
    }
  </div>
);
