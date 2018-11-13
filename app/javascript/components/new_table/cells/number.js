import React from 'react';
import styles from './number.scss';
import Dash from './dash';

const NumberCell = ({ value }) => (
  value
  ? <div className={styles.container}>
      <span>{ value }</span>
    </div>
  : <Dash />
)

export default NumberCell;
