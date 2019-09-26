import React from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';
import capitalize from 'lodash/capitalize';

import styles from 'features/filters/components/list_header.module.scss';

const ListHeader = ({ scope, children, editable }) => {
  const childClasses = cx({ [styles.select]: editable });

  return (
    <div className={styles.container}>
      <span>{`${capitalize(
        scope
      )} segment will include ${scope}s that match `}</span>
      <span className={childClasses}>{children}</span>
      <span> filters.</span>
    </div>
  );
};

ListHeader.propTypes = {
  scope: PropTypes.string,
  editable: PropTypes.bool,
  children: PropTypes.node
};

ListHeader.defaultProps = {
  scope: 'User',
  editable: false,
  children: null
};

export default ListHeader;
