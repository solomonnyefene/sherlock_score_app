import React from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import styles from './activation_item.module.scss';
import xIcon from '../../../../../assets/images/x.svg';

const ActivationItem = ({ condition }) => {
  const {
    title,
    completed,
  } = condition;

  const checkClasses = cx(styles.check, {
    [styles.completed]: completed,
    [styles.incomplete]: !completed,
  });

  const iconElement = completed
    ? <FontAwesomeIcon icon="check-circle" />
    : <img src={xIcon} />;

  return (
    <div className={styles.activationItem}>
      <div className={checkClasses}>
        { iconElement }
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
