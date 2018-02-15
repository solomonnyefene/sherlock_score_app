import React from 'react';
import styles from './percent.scss';

const Percent = ({ cellData, rowData }) => {
  if (!cellData) {
    return (
      <div className={ styles.container }>
        <span>-</span>
      </div>
    )
  }

  return (
    <div className={ styles.container }>
    <div className={ styles.number }>{ cellData }%</div>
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
