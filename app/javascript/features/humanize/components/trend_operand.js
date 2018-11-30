import React from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';

import styles from 'features/humanize/components/humanize.scss';

const HumanizeTrendOperand = ({ negate, children }) => (
  <span className={styles.summary}>
    <span className={styles.type}>Trend</span>
    {negate ? ' decreased by ' : ' increased by '}
    {children}
  </span>
);

HumanizeTrendOperand.propTypes = {
  negate: PropTypes.bool.isRequired,
};

HumanizeTrendOperand.defaultProps = {
  negate: false,
};

export default observer(HumanizeTrendOperand);
