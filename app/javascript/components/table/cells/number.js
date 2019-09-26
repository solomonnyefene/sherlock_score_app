import React from 'react';
import styles from './number.module.scss';
import Dash from './dash';

const NumberCell = ({ cellData, rowData }) =>
  !cellData ? (
    <Dash />
  ) : (
    <div className={styles.container}>
      <span>{cellData}</span>
    </div>
  );

export default NumberCell;
