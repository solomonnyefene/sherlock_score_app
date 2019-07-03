import React from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';

import styles from 'features/humanize/components/humanize.module.scss';

const HumanizeScoreOperand = ({ children }) => (
  <span className={styles.summary}>
    <span className={styles.type}>Score</span>
    {' '}
    {children}
  </span>
);

HumanizeScoreOperand.propTypes = {

};

export default observer(HumanizeScoreOperand);
