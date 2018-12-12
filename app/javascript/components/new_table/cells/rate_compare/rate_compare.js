import React, { Fragment } from 'react';
import cx from 'classnames';

import styles from './rate_compare.scss';
import RateCompareTooltip from './tooltip'

const RateCompare = ({ id, name, value, baseComparison, baseComparisonName }) => {
  let widthOffset = value - baseComparison;
  let marginLeft = 0;

  if (widthOffset >= 40) {
    widthOffset = 50;
    marginLeft = '-40px';
  } else if (widthOffset < -50) {
    widthOffset = -50;
  } else if ((widthOffset >= 0 && widthOffset <= 4)
    || (widthOffset <= 0 && widthOffset >= -4)) {
    widthOffset = 0;
    marginLeft = '-20px';
  }

  const isWorse = widthOffset < 0;
  const isBetter = widthOffset > 0;
  const fillStyle = {
    marginLeft,
    left: 50 + widthOffset + '%',
  };

  const barClasses = cx(
    styles.bar,
    {
      [styles.worse]: isWorse,
      [styles.better]: isBetter,
    }
  );

  return (
    <Fragment>
      <RateCompareTooltip
        id={id}
        name={name}
        value={value}
        rateDiff={widthOffset}
        baseComparison={baseComparison}
        baseComparisonName={baseComparisonName}
      />
      <div
        data-tip
        data-for={`details-${id}`}
        className={ styles.container }
      >
        <div className={ barClasses }>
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
    </Fragment>
  )
}

export default RateCompare;
