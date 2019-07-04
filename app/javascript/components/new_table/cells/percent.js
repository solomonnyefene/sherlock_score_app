import React from 'react';
import styles from './percent.module.scss';
import { round } from 'util/format';

const Percent = ({ value }) => {
  return (
    <div className={ styles.container }>
      <div className={ styles.number }>{ round(value, 0) }%</div>
      <div className={ styles.bar }>
        <div
          className={ styles.fill }
          style={{ width: value + '%' }}
        />
      </div>
    </div>
  )
}

export default Percent;
