import React from 'react';
import cx from 'classnames';
import map from 'lodash/map';
import range from 'lodash/range';

import styles from './progress.module.scss';

export default ({ currentStep, stepsLength }) => (
  <div className={styles.progressContainer}>
    {
      map(range(stepsLength), index => {
        const classnames = cx(styles.progressStep, {
          [styles.active]: (currentStep - 1) === index,
        });

        return <div key={index} className={classnames}></div>;
      })
    }
  </div>
);
