import React from 'react';

import styles from './side_panel_container.module.scss';
import SidePanel from './side_panel';

export default ({ children, rightPanelContent }) => (
  <div className={styles.container}>
    <SidePanel>
      { children }
    </SidePanel>
    <div className={styles.content}>
      { rightPanelContent }
    </div>
  </div>
);
