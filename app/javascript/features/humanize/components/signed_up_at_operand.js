import React from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';

import styles from 'features/humanize/components/humanize.module.scss';

const HumanizeSignedUpAtOperand = (props) => {
  return (
    <span className={styles.summary}>
      <span className={styles.type}>Signed Up</span>
    </span>
  );
};

HumanizeSignedUpAtOperand.propTypes = {

};

HumanizeSignedUpAtOperand.defaultProps = {

};

export default observer(HumanizeSignedUpAtOperand);
