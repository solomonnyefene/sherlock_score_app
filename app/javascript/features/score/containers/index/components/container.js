import React, { memo } from 'react';

import GroupButton from 'components/group_button';
import ScoreMetricCard from './score_metric_card';

import { GROUP, USERS } from '../constants';
import styles from './container.module.scss';

export default memo(({ scores, scope, setScope, empty }) => (
  <div className={styles.container}>
    <div className={styles.header}>
      <div className={styles.left}>
        {empty ? 'loading...' : `${scores.length} profiles`}
      </div>
      <div className={styles.right}>
        <GroupButton
          onClick={value => setScope(value)}
          value={scope}
          buttons={[
            {
              title: 'Account',
              value: GROUP
            },
            {
              title: 'Users',
              value: USERS
            }
          ]}
        />
      </div>
    </div>
    <div className={styles.body}>
      {empty
        ? new Array(4).fill('').map(() => <ScoreMetricCard empty />)
        : scores.map(_score => (
            <ScoreMetricCard score={_score} scope={scope} key={_score.id} />
          ))}
    </div>
  </div>
));
