import React from 'react';
import styles from './percent.module.scss';

const PercentChange = ({ cellData, rowData }) => {
  const current = cellData[0];
  const original = cellData[1];
  const change = Math.round((current - original) / (original || 1));
  let changeText = `${change}%`;
  let changeClass = change > 0 ? styles.plus : styles.minus;

  if (change === 0){
    changeText = '-';
    changeClass = '';
  }

  if (original === null){
    changeText = 'new';
    changeClass = styles.new;
  }

  return (
    <div className={ styles.container }>
      <span className={changeClass}>{ changeText }</span>
    </div>
  );
}

export default PercentChange;
