import React from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';
import styles from 'features/filters/components/list_header.module.scss';

const ListHeader = ({ children, editable }) => {
  const childClasses = cx({ [styles.select]: editable });

  return (
    <div className={styles.container}>
      <span>Only include people who meet </span>
      <span className={childClasses}>{children}</span>
      <span> of the following</span>
    </div>
  );
};

ListHeader.propTypes = {
  editable: PropTypes.bool,
};

ListHeader.defaultProps = {
  editable: false,
};

export default ListHeader;
