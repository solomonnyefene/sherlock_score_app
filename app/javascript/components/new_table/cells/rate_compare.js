import React from 'react';
import styles from './rate_compare.scss';
import { round } from 'util/format';

const RateCompare = ({ value, baseComparison }) => {
  let widthOffset = value - baseComparison;
  let marginLeft = 0;

  if (widthOffset >= 40) {
    widthOffset = 50;
    marginLeft = '-40px';
  } else if (widthOffset < -50) {
    widthOffset = -50;
  } else if ((widthOffset >= 0 && widthOffset <= 2)
    || (widthOffset <= 0 && widthOffset >= -2)) {
    widthOffset = 0;
    marginLeft = '-20px';
  }

  const fillStyle = {
    marginLeft,
    left: 50 + widthOffset + '%',
  };

  return (
    <div className={ styles.container }>
      <div className={ styles.bar }>
        <div
          className={ styles.fill }
          style={ fillStyle }
        >
          <div className={ styles.fillInside } />
        </div>
      </div>
      <div className={ styles.label }>
        <span>Worse</span>
        <span>Even</span>
        <span>Better</span>
      </div>
    </div>
  )
}

export default RateCompare;
