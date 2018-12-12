import React, { Component, Fragment } from 'react';
import PropTypes from 'prop-types';
import ReactTooltip from 'react-tooltip';

import styles from './tooltip.scss';

const ContentPartial = ({ title, value, isWorse, isBetter }) => {
  return (
    <div className={styles.partial}>
      <span className={styles.partialTitle}>
        {title}
      </span>
      <span 
        className={`
          ${styles.partialValue}
          ${isWorse ? styles.worse : ''}
          ${isBetter ? styles.better : ''}
        `}
      >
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

    return (
      <Fragment>
        <span
          className={`
            ${isWorse ? styles.worse : ''}
            ${isBetter ? styles.better : ''}
          `}
        >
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
        {baseText}
        {this.getComparisonText(isWorse, isBetter)}
        {baseName}
      </Fragment>
    );
  };

  render () {
    const {
      id,
      name,
      value,
      rateDiff,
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
              {name}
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
              title="This segment"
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
