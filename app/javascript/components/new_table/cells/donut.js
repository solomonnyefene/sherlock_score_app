import React from 'react';
import styles from './donut.scss';

import Donut from 'components/donut';

const Percent = ({ value }) => (
  <div className={ styles.container }>
    <div className={ styles.number }>{ value }</div>
    <Donut className={styles.donut} percent={value} radius={12} padding={10} strokeWidth={6} showNum={false} />
  </div>
)

export default Percent;
