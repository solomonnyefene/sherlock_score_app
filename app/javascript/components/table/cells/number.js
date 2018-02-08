import React from 'react';
import styles from './number.scss';

const NumberCell = ({ cellData, rowData }) => (
  <div className={styles.container}>
    <span>{ cellData }</span>
  </div>
)

export default NumberCell;
