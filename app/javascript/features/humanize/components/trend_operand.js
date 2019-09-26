import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';

import styles from 'features/humanize/components/humanize.module.scss';

const HumanizeTrendOperand = ({ negate, compareTo, children }) => (
  <span className={styles.summary}>
    <span className={styles.type}>Trend</span>
    {negate ? ' decreased by ' : ' increased by '}
    {children}
    {compareTo
      ? ` vs ${compareTo} day${compareTo > 1 ? 's' : ''} ago`
      : ' vs last scoring period'}
  </span>
);

HumanizeTrendOperand.propTypes = {
  negate: PropTypes.bool.isRequired,
  compareTo: PropTypes.number
};

HumanizeTrendOperand.defaultProps = {
  negate: false
};

export default observer(HumanizeTrendOperand);
