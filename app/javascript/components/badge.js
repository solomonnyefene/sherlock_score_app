import React, { Fragment } from 'react';
import ReactTooltip from 'react-tooltip';
import classNames from 'classnames';
import uuid from 'uuid/v4';

import styles from './badge.module.scss';

export default ({
  children,
  type,
  className,
  tooltipContent,
  tooltipPlace = 'top',
  ...props
}) => {
  const uniqueId = uuid();
  const tooltipClasses = classNames(
    styles.badge,
    className,
    styles[type],
  );

  return (
    <Fragment>
      <div
        data-tip
        data-for={`tooltip-${uniqueId}`}
        className={tooltipClasses}
        { ...props }
      >
        {children}
      </div>
      {Boolean(tooltipContent) && (
        <ReactTooltip
          effect="solid"
          place={tooltipPlace}
          id={`tooltip-${uniqueId}`}
          className={styles.tooltip}
        >
          {tooltipContent}
        </ReactTooltip>
      )}
    </Fragment>
  );
};
