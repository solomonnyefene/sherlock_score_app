import React from 'react';
import classnames from 'classnames';

// import { improvement, formattedImprovement } from 'util/format';
import { improvement, formattedImprovement } from '../../javascript/util/format';


import theme from 'lib/ui_common/score_theme.module.scss';
import styles from './delta.module.scss';

export default ({
  current,
  previous,
  maxDigits,
  className,
  period = 'yesterday',
  positiveColor = theme.carribbeanGreen,
  negativeColor = theme.darkTextColor,
}) => {
  const delta = formattedImprovement(current, previous, maxDigits);

  if (!delta) {
    return null;
  }

  const positiveDelta = improvement(current, previous) > 0;
  const classes = classnames(
    {
      [styles.number]: true,
    },
    className
  );

  const deltaStyle = {
    color: positiveDelta ? positiveColor : negativeColor,
  };

  return (
    <React.Fragment>
      <span className={classes} style={deltaStyle}>
        {delta}
      </span>
      {'  '} {!period ? null : `vs ${period}`}
    </React.Fragment>
  );
};
