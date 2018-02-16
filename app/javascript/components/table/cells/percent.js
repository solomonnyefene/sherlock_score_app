import React from 'react';
import styles from './percent.scss';
import Dash from './dash';
import { round } from 'util/format';

const Percent = ({ cellData, rowData }) => {
  return (
    <div className={ styles.container }>
    <div className={ styles.number }>{ round(cellData, 0) }%</div>
    <div className={ styles.bar }>
      <div
        className={ styles.fill }
        style={{ width: cellData + '%' }}
      />
    </div>
  </div>
  )
}

export default Percent;
