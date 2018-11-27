import React from 'react';
import classnames from 'classnames';
import PropTypes from 'prop-types';
import isNil from 'lodash/isNil';
import { numeric } from 'util/format';

import styles from './filter_button.scss';

const FilterButton = ({
  id, label, count, active, standalone, onClick, className
}) => {
  const containerClasses = classnames(
    styles.buttonContainer,
    { [styles.standaloneButton]: standalone },
    className
  );

  const buttonClasses = classnames(
    styles.buttonContent,
    { [styles.activeFilter]: active }
  );

  return (
    <div
      className={containerClasses}
      onClick={() => onClick(id)}
    >
      <div className={buttonClasses}>
        <div>
          {label}
        </div>
        <div>
          {isNil(count) ? '-' : numeric(count)}
        </div>
      </div>
    </div>
  );
};

FilterButton.propTypes = {
  id: PropTypes.number,
  label: PropTypes.string.isRequired,
  count: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  active: PropTypes.bool,
  standalone: PropTypes.bool,
  onClick: PropTypes.func
};

export default FilterButton;
