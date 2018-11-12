import React from 'react';
import styles from './number.scss';
import Dash from './dash';

const NumberCell = ({ cellData }) => (
  cellData
  ? <div className={styles.container}>
      <span>{ cellData }</span>
    </div>
  : <Dash />
)

export default NumberCell;
