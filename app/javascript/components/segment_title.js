import React from 'react';
import map from 'lodash/map';
import isArray from 'lodash/isArray';

import styles from './segment_title.scss';

export default ({ title, actions }) => (
  <div className={styles.titleBar}>
    <div>{title}</div>
    {actions && isArray(actions)
      ? (
        <div className={styles.actionContainer}>
          {map(actions, action => action)}
        </div>
      ) : null
    }
  </div>
);
