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

const CriteriaSelector = ({ criteria, onClickCriteria }) => {
  const [selected, setSelected] = useState([0]);

  const handleCircleColor = (length, index) => {
    if (length - 1 === index) {
      return circleColors[9];
    }

    return circleColors[index];
  };

  const handleSelect = async id => {
    if (selected.includes(id)) {
      const newSelected = selected.filter(item => item !== id);
      onClickCriteria(newSelected);
      return setSelected(newSelected);
    }

    if (selected.includes(0)) {
      onClickCriteria([id]);
      return setSelected([id]);
    }

    const newSelected = [...selected, id];
    setSelected(newSelected);
    onClickCriteria(newSelected);
  };

  return (
    <div>
      <section
        className={classNames({
          [styles.criteria]: !selected.includes(0),
          [styles['criteria-selected']]: selected.includes(0)
        })}
        onClick={() => setSelected([0])}
      >
        <span className={styles['criteria-name']}>All accounts</span>
      </section>
      {criteria.map(({ id, percentage }, index) => (
        <section
          className={classNames({
            [styles.criteria]: !selected.includes(id),
            [styles['criteria-selected']]: selected.includes(id)
          })}
          onClick={() => handleSelect(id)}
          key={id}
        >
          <span
            className={styles.circle}
            style={{
              backgroundColor: handleCircleColor(criteria.length, index)
            }}
          />
          <span className={styles['criteria-name']}>
            {percentage}% activation
          </span>
        </section>
      ))}
    </div>
  );
};

CriteriaSelector.propTypes = {
  criteria: PropTypes.arrayOf(PropTypes.object).isRequired,
  onClickCriteria: PropTypes.func.isRequired,
}

export default CriteriaSelector;
