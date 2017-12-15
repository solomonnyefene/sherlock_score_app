import React from 'react';
import styles from './percent.scss';

const PercentChange = ({ cellData, rowData }) => {
  const current = cellData[0];
  const original = cellData[1];
  const change = Math.round((current - original) / (original || 1));

  return (
    <div className={ styles.container }>
      { change }%
    </div>
  );
}

export default PercentChange;
