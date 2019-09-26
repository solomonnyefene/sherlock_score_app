import React from 'react';
import styles from './donut.module.scss';

import Donut from 'components/donut';

const Percent = ({ cellData, rowData }) => (
  <div className={styles.container}>
    <div className={styles.number}>{cellData}</div>
    <Donut
      className={styles.donut}
      percent={cellData}
      radius={12}
      padding={10}
      strokeWidth={6}
      showNum={false}
    />
  </div>
);

export default Percent;
