import classNames from 'classnames';
import PropTypes from 'prop-types';
import React from 'react';
import { percentage } from 'util/format';

import styles from './progress_bar.scss';

const ProgressBar = ({ height = 10, now = 0, max = 1, radius = 5, theme = 'blue' }) => {
  const width = percentage(now / max, { maxDigits: 0, ignoreMinNonZero: true });
  const barStyles = { height, borderRadius: radius };
  const classes = classNames(styles.progress, {
    [styles.green]: theme === 'green'
  });

  return (
    <div className={styles.bar} style={{ ...barStyles }}>
      <div className={classes} style={{ width, ...barStyles }} />
    </div>
  );
};

ProgressBar.propTypes = {
  height: PropTypes.number,
  now: PropTypes.number,
  max: PropTypes.number,
  theme: PropTypes.oneOf(['blue', 'green'])
};

export default ProgressBar;
