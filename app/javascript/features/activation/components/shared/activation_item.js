import React from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import styles from './activation_item.scss';

const ActivationItem = ({ condition }) => {
  const {
    title,
    completed,
  } = condition;

  const checkClasses = cx(styles.check, {
    [styles.completed]: completed,
  });

  return (
    <div className={styles.activationItem}>
      <div className={checkClasses}>
        <FontAwesomeIcon icon={completed ? 'check-circle' : 'circle'} />
      </div>
      <div className={styles.title}>
        { title }
      </div>
    </div>
  );
};

ActivationItem.propTypes = {
  condition: PropTypes.object.isRequired,
};

export default ActivationItem;
