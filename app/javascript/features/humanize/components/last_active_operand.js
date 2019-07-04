import React from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';

import styles from 'features/humanize/components/humanize.module.scss';

const HumanizeLastActiveAtOperand = (props) => {
  return (
    <span className={styles.summary}>
      <span className={styles.type}>Last Active</span>
    </span>
  );
};

HumanizeLastActiveAtOperand.propTypes = {

};

HumanizeLastActiveAtOperand.defaultProps = {

};

export default observer(HumanizeLastActiveAtOperand);
