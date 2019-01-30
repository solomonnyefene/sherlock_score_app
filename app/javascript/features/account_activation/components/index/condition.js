import React from 'react';
import PropTypes from 'prop-types';

import styles from './condition.scss';

const Condition = ({ condition }) => (
  <div className={styles.container}>
    <div className={styles.type}>
      { condition.type }
    </div>
    <div className={styles.title}>
      { condition.title }
    </div>
  </div>
);

Condition.propTypes = {
  condition: PropTypes.object.isRequired,
};

export default Condition;
