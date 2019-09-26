import React from 'react';
import styles from './donut.module.scss';

import Donut from 'components/donut';

const Percent = ({ value }) => (
  <div className={styles.container}>
    <Donut
      className={styles.donut}
      percent={value}
      radius={12}
      padding={10}
      strokeWidth={6}
      showNum={false}
    />
    <div className={styles.number}>{value}</div>
  </div>
);

export default Percent;
