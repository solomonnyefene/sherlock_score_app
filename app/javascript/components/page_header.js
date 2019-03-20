import React from 'react';
import PropTypes from 'prop-types';

import styles from './page_header.scss';

const PageHeader = props => {
  const {
    title,
    actions,
  } = props;

  return (
    <div className={styles.container}>
      <div>{ title }</div>
      <div className={styles.actions}>
        { actions }
      </div>
    </div>
  );
};

PageHeader.propTypes = {
  title: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.element,
  ]).isRequired,
  actions: PropTypes.arrayOf(PropTypes.node),
};

PageHeader.defaultProps = {
  actions: [],
};

export default PageHeader;
