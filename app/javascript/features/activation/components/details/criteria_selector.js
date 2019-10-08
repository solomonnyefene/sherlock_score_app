import React, { useState } from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';

import styles from './criteria_selector.module.scss';

const circleColors = [
  '#CD1F20',
  '#F5A623',
  '#F8DA54',
  '#5D29B2',
  '#8E5DF4',
  '#043793',
  '#2984ED',
  '#35B5BE',
  '#4FDFE7 ',
  '#14CC84'
];

const CriteriaSelector = ({ criteria, scope, onClickCriteria }) => {
  const [selected, setSelected] = useState([]);

  const label = scope === 'account' ? 'Accounts' : 'Users';
  
  const handleCircleColor = (length, index) => {
    if (length - 1 === index) {
      return circleColors[9];
    }

    return circleColors[index];
  };

  const handleSelect = async value => {
    if (value === null) {
      onClickCriteria([]);
      return setSelected([]);
    }
    
    if (selected.includes(value)) {
      const newSelected = selected.filter(item => item !== value);
      onClickCriteria(newSelected);
      return setSelected(newSelected);
    }

    const newSelected = [...selected, value];
    setSelected(newSelected);
    onClickCriteria(newSelected);
  };

  return (
    <div>
      <section
        className={classNames({
          [styles.criteria]: selected.length > 0,
          [styles['criteria-selected']]: selected.length === 0
        })}
        onClick={() => handleSelect(null)}
      >
        <span className={styles['criteria-name']}>All {label}</span>
      </section>
      {criteria.map(({ id, percentage, value }, index) => (
        <section
          className={classNames({
            [styles.criteria]: !selected.includes(value),
            [styles['criteria-selected']]: selected.includes(value)
          })}
          onClick={() => handleSelect(value)}
          key={id}
        >
          <span
            className={styles.circle}
            style={{
              backgroundColor: handleCircleColor(criteria.length, index)
            }}
          />
          <span className={styles['criteria-name']}>
            {percentage} activation
          </span>
        </section>
      ))}
    </div>
  );
};

CriteriaSelector.propTypes = {
  criteria: PropTypes.arrayOf(PropTypes.object).isRequired,
  onClickCriteria: PropTypes.func.isRequired
};

export default CriteriaSelector;
