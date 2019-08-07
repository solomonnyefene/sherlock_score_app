import React, { Fragment } from 'react';
import ReactTooltip from 'react-tooltip';
import classNames from 'classnames';
import uuid from 'uuid/v4';

import styles from './badge.module.scss';

export default ({ children, className, tooltipContent }) => {
  const uniqueId = uuid();

  return (
    <Fragment>
      <div
        data-tip
        data-for={`tooltip-${uniqueId}`}
        className={classNames(styles.badge, className)}
      >
        {children}
      </div>
      {Boolean(tooltipContent) && (
        <ReactTooltip
          effect="solid"
          id={`tooltip-${uniqueId}`}
          className={styles.tooltip}
        >
          {tooltipContent}
        </ReactTooltip>
      )}
    </Fragment>
  );
};
