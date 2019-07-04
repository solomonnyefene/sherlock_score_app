import React from 'react';
import classnames from 'classnames';
import PropTypes from 'prop-types';

import styles from './show_filters_button.module.scss';

const FilterButton = ({
  label, active, onClick
}) => {
  const buttonClasses = classnames(
    styles.buttonContainer,
    {
      [styles.active]: active,
    }
  );

  return (
    <div
      onClick={onClick}
      className={buttonClasses}
    >
      {label}
    </div>
  );
};

FilterButton.propTypes = {
  label: PropTypes.string.isRequired,
  active: PropTypes.bool,
  onClick: PropTypes.func
};

export default FilterButton;
