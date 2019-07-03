import React from 'react';
import styles from './percent.module.scss';
import Dash from './dash';
import { round } from 'util/format';

const Percent = ({cellData}) => {
  return (
    <div className={ styles.container }>
    <div className={ styles.number }>{cellData}%</div>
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
