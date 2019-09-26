import React from 'react';
import PropTypes from 'prop-types';
import { noop } from 'lodash';

import styles from 'features/filters/components/edit/add_condition.module.scss';

const AddCondition = ({ disabled, editable, isNested, onClick }) => {
  if (!editable || isNested) {
    return null;
  }

  return (
    <a
      disabled={disabled}
      onClick={disabled ? noop : onClick}
      className={styles.link}
    >
      + add condition
    </a>
  );
};

AddCondition.propTypes = {
  disabled: PropTypes.bool,
  editable: PropTypes.bool,
  isNested: PropTypes.bool,
  onClick: PropTypes.func
};

AddCondition.defaultProps = {
  disabled: false,
  editable: false,
  isNested: false,
  onClick: noop
};

export default AddCondition;
