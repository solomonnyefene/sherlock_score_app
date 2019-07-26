import React from 'react';
import cx from 'classnames';

import styles from './side_panel.module.scss';

export default ({ children, blueTheme = false }) => (
  <div className={cx(styles.sidePanel, { [styles.blueTheme]: blueTheme })}>
    { children }
  </div>
);
