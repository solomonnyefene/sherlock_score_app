import React from 'react';
import PropTypes from 'prop-types';

import styles from './details.scss';

const ActivationItem = ({ condition }) => (
  <div className={styles.activationItem}>
    <div className={styles.check}>
      { condition.completed ? 'V' : 'X' }
    </div>
    <div className={styles.title}>
      { condition.title }
    </div>
  </div>
);

ActivationItem.propTypes = {
  condition: PropTypes.object.isRequired,
};

export default ActivationItem;
