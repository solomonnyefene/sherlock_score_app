import React from 'react';
import classnames from 'classnames';

import { improvement, formattedImprovement } from 'util/format';
import styles from './delta.scss';

export default ({
  current, previous, maxDigits, className, period = 'yesterday'
}) => {
  const delta = formattedImprovement(current, previous, maxDigits);

  if (!delta) {
    return null;
  }

  const positiveDelta = improvement(current, previous) > 0;
  const classes = classnames({
    [styles.number]: true,
    [styles.positive]: positiveDelta
  }, className);

  return (
    <React.Fragment>
      <span className={classes}>
        {delta}
      </span>
      {'  '} {!period ? null : `vs ${period}`}
    </React.Fragment>
  )
};
