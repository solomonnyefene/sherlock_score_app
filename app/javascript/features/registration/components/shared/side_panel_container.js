import React from 'react';
import cx from 'classnames';

import styles from './side_panel_container.module.scss';
import SidePanel from './side_panel';
import Overlay from 'components/core/overlay';

export default ({ children, rightPanelContent, overlay }) => (
  <div className={styles.container}>
    <Overlay
      type="fixed"
      className={cx(styles.overlay, { [styles.visible]: overlay })}
    />
    <SidePanel>
      { children }
    </SidePanel>
    <div className={styles.content}>
      { rightPanelContent }
    </div>
  </div>
);
