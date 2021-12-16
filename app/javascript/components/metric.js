import React from 'react';
import classnames from 'classnames';
import isNil from 'lodash/isNil';

import theme from 'lib/ui_common/score_theme.module.scss';
import Donut from 'components/donut';
import Delta from 'components/delta';
import styles from './metric.module.scss';

export default ({
  metric,
  percentage,
  current,
  previous,
  deltaLabel,
  color,
  breakLine = false,
}) => (
  <div className={!breakLine ? styles.container : undefined}>
    <div className={styles.container}>
      <span className={styles.metric} style={{ color }}>
        {metric ? metric : '-'}
      </span>
      {percentage ? (
        <div className={styles.donutWrapper}>
          <Donut
            percent={percentage * 100}
            radius={styles.metricDonutSize / 2}
            strokeWidth={6}
            showNum={false}
          />
        </div>
      ) : null}
    </div>
    {!isNil(previous) ? (
      <div
        className={classnames(styles.deltaContainer, {
          [styles.breakLine]: breakLine,
        })}
      >
        <Delta
          current={current}
          previous={previous}
          period={deltaLabel}
          negativeColor={theme.mandy}
          className={styles.delta}
        />
      </div>
    ) : null}
  </div>
);
