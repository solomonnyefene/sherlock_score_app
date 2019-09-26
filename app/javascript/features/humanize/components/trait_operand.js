import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';

import styles from 'features/humanize/components/humanize.module.scss';

const DID = 'Has trait ';
const NOT = 'Does not have trait ';

const HumanizeTraitOperand = ({ trait, negate, scope, children }) => {
  const typePrefix = scope === 'user' ? 'User ' : '';

  return (
    <span className={styles.summary}>
      <span className={styles.type}>
        {typePrefix}
        Trait
      </span>
      {negate ? NOT : DID}
      <span className={styles.value}>{trait}</span> {children}
    </span>
  );
};

HumanizeTraitOperand.propTypes = {
  trait: PropTypes.string.isRequired,
  negate: PropTypes.bool,
  scope: PropTypes.oneOf(['user', 'group'])
};

HumanizeTraitOperand.defaultProps = {
  negate: false,
  scope: 'user'
};

export default observer(HumanizeTraitOperand);
