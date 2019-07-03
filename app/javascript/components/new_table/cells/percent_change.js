import React from 'react';
import styles from './percent.module.scss';

const PercentChange = ({ cellData }) => {
  const current = cellData[0];
  const original = cellData[1];

  let changeText
  let changeClass

  if (original === null) {
    changeText = 'new';
    changeClass = styles.new;
  } else {
    const change = Math.round((current - original) / (original || 1));

    changeText = change === 0 ? '-' : `${change}%`;
    changeClass = change === 0 ?  '' : styles[change > 0 ? 'plus' : 'minus'];
  }

  return (
    <div className={ styles.container }>
      <span className={ changeClass }>{ changeText }</span>
    </div>
  );
}

export default PercentChange;
