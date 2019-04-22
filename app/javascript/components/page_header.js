import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';

import styles from './page_header.scss';

const PageHeader = props => {
  const {
    box,
    title,
    actions,
  } = props;

  const containerClasses = classnames(styles.container, {
    [styles.box]: box,
  });

  return (
    <div className={containerClasses}>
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
  box: PropTypes.bool,
  actions: PropTypes.arrayOf(PropTypes.node),
};

PageHeader.defaultProps = {
  box: false,
  actions: [],
};

export default PageHeader;
