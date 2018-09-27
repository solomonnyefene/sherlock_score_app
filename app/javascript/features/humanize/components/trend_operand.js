import React from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';

import styles from 'features/humanize/components/humanize.scss';

const HumanizeTrendOperand = ({ children }) => (
  <span className={styles.summary}>
    <span className={styles.type}>Trend</span>
    {' '}
    {children}
  </span>
);

HumanizeTrendOperand.propTypes = {

};

export default observer(HumanizeTrendOperand);
