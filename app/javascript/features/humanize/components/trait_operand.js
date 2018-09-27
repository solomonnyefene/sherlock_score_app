import React from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';

import styles from 'features/humanize/components/humanize.scss';

const HumanizeTraitOperand = ({ trait, children }) => {
  return (
    <span className={styles.summary}>
      <span className={styles.type}>Trait</span>
      <span className={styles.value}>{trait}</span>
      {' '}
      {children}
    </span>
  );
};

HumanizeTraitOperand.propTypes = {
  trait: PropTypes.string.isRequired,
};

export default observer(HumanizeTraitOperand);
