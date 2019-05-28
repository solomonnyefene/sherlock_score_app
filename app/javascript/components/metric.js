import React from 'react';
import isNil from 'lodash/isNil';

import theme from 'lib/ui_common/score_theme.scss';
import Donut from 'components/donut';
import Delta from 'components/delta';
import styles from './metric.scss';

export default ({
  metric, percentage, current, previous, deltaLabel, color
}) => (
  <div className={styles.container}>
    <span className={styles.metric} style={{ color }}>
      {metric ? metric : '-'}
    </span>
    { percentage ? (
      <div className={styles.donutWrapper}>
        <Donut
          percent={percentage * 100}
          radius={styles.metricDonutSize / 2}
          strokeWidth={6}
          showNum={false}
        />
      </div>
    ) : null}
    { !isNil(previous) ? (
      <div className={styles.deltaContainer}>
        <Delta
          current={current}
          previous={previous}
          period={deltaLabel}
          negativeColor={theme.mandy}
          className={styles.delta}
        />
      </div>
    ): null}
  </div>
);
