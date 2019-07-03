import React from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';

import styles from 'features/humanize/components/humanize.module.scss';

const HumanizeActivationRateOperand = ({ children }) => (
  <span className={styles.summary}>
    <span className={styles.type}>Activation Rate</span>
    {' '}
    {children}
  </span>
);

HumanizeActivationRateOperand.propTypes = {

};

export default observer(HumanizeActivationRateOperand);
