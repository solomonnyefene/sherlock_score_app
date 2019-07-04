import React, { Component, Fragment } from 'react';
import PropTypes from 'prop-types';
import ReactTooltip from 'react-tooltip';
import cx from 'classnames';

import styles from './tooltip.module.scss';

const ContentPartial = ({ title, value, isWorse, isBetter }) => {
  const partialValueClasses = cx(
    styles.partialValue,
    {
      [styles.worse]: isWorse,
      [styles.better]: isBetter,
    },
  );

  return (
    <div className={ styles.partial }>
      <span className={ styles.partialTitle }>
        {title}
      </span>
      <span className={ partialValueClasses }>
        {`${value}%`}
      </span>
    </div>
  );
};

class RateCompareTooltip extends Component {
  static propTypes = {
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    value: PropTypes.number.isRequired,
    rateDiff: PropTypes.number.isRequired,
    segmentName: PropTypes.string.isRequired,
    baseComparison: PropTypes.number.isRequired,
    baseComparisonName: PropTypes.string,
  };

  static defaultProps = {
    baseComparisonName: '',
  };

  getComparisonText = (isWorse, isBetter) => {
    const {
      rateDiff,
    } = this.props;

    if (rateDiff === 0) {
      return ' EVEN with ';
    }

    const textClasses = cx({
      [styles.worse]: isWorse,
      [styles.better]: isBetter,
    });

    return (
      <Fragment>
        <span className={textClasses}>
          {`${rateDiff > 0 ? ' BETTER ' : ' WORSE '}`}
        </span>
        than{' '}
      </Fragment>
      
    );
  };

  getDescriptionText = (isWorse, isBetter) => {
    const {
      baseComparisonName,
    } = this.props;

    const baseText = 'Adoption rate of this segment is';
    const baseName = (baseComparisonName || '').toLowerCase();

    return (
      <Fragment>
        { baseText }
        { this.getComparisonText(isWorse, isBetter) }
        { baseName }
      </Fragment>
    );
  };

  render () {
    const {
      id,
      name,
      value,
      rateDiff,
      segmentName,
      baseComparison,
      baseComparisonName,
    } = this.props;

    const isWorse = rateDiff < 0;
    const isBetter = rateDiff > 0;

    return (
      <ReactTooltip
        id={`details-${id}`}
        effect="solid"
      >
        <div className={styles.container}>
          <div className={`${styles.section} ${styles.border}`}>
            <span className={styles.title}>
              EVENT: {name}
            </span>
          </div>
          <div 
            className={`
              ${styles.section}
              ${styles.border}
              ${styles.content}
              ${styles.normalLineHeight}
            `}
          >
            <ContentPartial
              isWorse={isWorse}
              isBetter={isBetter}
              title={segmentName}
              value={value}
            />
            <ContentPartial
              title={baseComparisonName}
              value={baseComparison}
            />
          </div>
          <div className={`${styles.section} ${styles.normalLineHeight}`}>
            <span className={styles.description}>
              {this.getDescriptionText(isWorse, isBetter)}
            </span>
          </div>
        </div>
      </ReactTooltip>
    )
  }
}

export default RateCompareTooltip;
