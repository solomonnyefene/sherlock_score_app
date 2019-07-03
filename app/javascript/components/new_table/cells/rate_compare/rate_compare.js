import React, { Fragment } from 'react';
import cx from 'classnames';

import styles from './rate_compare.module.scss';
import RateCompareTooltip from './tooltip'

const RateCompare = ({ id, name, value, baseComparison, baseComparisonName, segmentName }) => {
  let widthOffset = value - baseComparison;
  widthOffset = Math.max(widthOffset, -50);
  widthOffset = Math.min(widthOffset, 50);

  const fillStyle = {
    left: 50 + widthOffset + '%',
  };

  const barClasses = cx(
    styles.bar,
    {
      [styles.worse]: widthOffset < 0,
      [styles.better]: widthOffset > 0,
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
        segmentName={segmentName}
      />
      <div
        data-tip
        data-for={`details-${id}`}
        className={ styles.container }
      >
        <div className={ barClasses }>
          <div className={ styles.fillContainer }>
            <div
              className={ styles.fill }
              style={ fillStyle }
            >
              <div className={ styles.fillInside } />
            </div>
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
