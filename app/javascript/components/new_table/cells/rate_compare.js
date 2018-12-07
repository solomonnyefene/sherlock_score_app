import React from 'react';
import styles from './rate_compare.scss';
import { round } from 'util/format';

const RateCompare = ({ value, baseComparison }) => {
  let widthOffset = value - baseComparison;

  if (widthOffset > 50) {
    widthOffset = 50;
  } else if (widthOffset < -50) {
    widthOffset = -50;
  } else if ((widthOffset >= 0 && widthOffset <= 2)
    || (widthOffset <= 0 && widthOffset >= -2)) {
    widthOffset = 0;
  }

  const fillStyle = {
    left: 50 + widthOffset + '%',
    marginLeft: widthOffset === 0 ? '-20px' : 0,
  };

  return (
    <div className={ styles.container }>
      <div className={ styles.number }>{ round(widthOffset, 0) }%</div>
      <div className={ styles.bar }>
        <div
          className={ styles.fill }
          style={ fillStyle }
        >
          <div className={ styles.fillInside } />
        </div>
      </div>
    </div>
  )
}

export default RateCompare;
