import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import styles from './activation_filter.module.scss';
import xIcon from '../../../../../assets/images/x.svg';

const ActivationFilter =  ({ title, onClick, isSelected }) => {
  const [selected, setSelected] = useState(isSelected);

  useEffect(() => {
    setSelected(isSelected)
  }, [isSelected])

  const checkClasses = cx(styles.check, {
    [styles.completed]: selected === 'check',
  });

  const xClasses = cx(styles.check, styles.incomplete, {
    [styles.incompleteSelected]: selected === 'incomplete',
  });

  const handleClick = (clicked) => {
    const isSelected = clicked === selected ? null : clicked
    setSelected(isSelected)
    onClick(isSelected)
  };

  return (
    <div className={styles.container}>
      <div className={styles.activationItem}>
        <div className={styles.displayFlex}>
          <div
            className={checkClasses}
            onClick={() => handleClick('check')}
          >
            <FontAwesomeIcon icon="check-circle" />
          </div>
          <div
            className={xClasses}
            onClick={() => handleClick('incomplete')}
          >
            <img src={xIcon} />
          </div>
        </div>
        <div className={styles.title}>
          { title }
        </div>
      </div>
      {selected !== null && (
        <span
          className={styles.clearLink}
          onClick={() => handleClick(null)}
        >
          Clear
        </span>
      )}
    </div>
  );
};

ActivationFilter.propTypes = {
  title: PropTypes.node.isRequired,
};

export default ActivationFilter;
