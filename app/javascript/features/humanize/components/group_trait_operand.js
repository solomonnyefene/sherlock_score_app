import React from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';

import styles from 'features/humanize/components/humanize.module.scss';

const DID = 'Has trait ';
const NOT = 'Does not have trait ';

const HumanizeGroupTraitOperand = ({ trait, negate, children }) => {
  return (
    <span className={styles.summary}>
      <span className={styles.type}>Account Trait</span>
      {negate ? NOT : DID}
      <span className={styles.value}>{trait}</span>
      {' '}
      {children}
    </span>
  );
};

HumanizeGroupTraitOperand.propTypes = {
  trait: PropTypes.string.isRequired,
  negate: PropTypes.bool,
};

HumanizeGroupTraitOperand.defaultProps = {
  negate: false,
};

export default observer(HumanizeGroupTraitOperand);
