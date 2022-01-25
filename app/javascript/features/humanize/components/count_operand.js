import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';

import styles from 'features/humanize/components/humanize.module.scss';

const HumanizeCountOperand = ({ ambit, children }) => {
  return (
    <span className={styles.summary}>
      <span className={styles.type}>Users</span>
      <span className={styles.value}>{ambit.replaceAll('_', ' ')}</span>
      {' users '}
      {children}
    </span>
  );
};

HumanizeCountOperand.propTypes = {
  ambit: PropTypes.string.isRequired,
};

HumanizeCountOperand.defaultProps = {};

export default observer(HumanizeCountOperand);
