import React from 'react';

import MetricsCard from 'components/metrics_card';
import styles from './stats_bar.scss';

export default ({ metrics, segment }) => (
  <div className={styles.statsBarContainer}>
    {metrics.map(metricArray => (
      <MetricsCard key={metricArray[0].key} metrics={metricArray} segment={segment}/>
    ))}
  </div>
);
