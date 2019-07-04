import React from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';
import styles from 'features/filters/components/list_header.module.scss';

const GlobalFilterListHeader = ({ children, editable }) => {
  const childClasses = cx({ [styles.select]: editable });

  return (
    <div className={styles.container}>
      <span>Only users who match </span>
      <span className={childClasses}>{children}</span>
      <span> of the following will be included:</span>
    </div>
  );
};

GlobalFilterListHeader.propTypes = {
  editable: PropTypes.bool,
};

GlobalFilterListHeader.defaultProps = {
  editable: false,
};

export default GlobalFilterListHeader;
