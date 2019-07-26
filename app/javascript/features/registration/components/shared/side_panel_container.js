import React from 'react';
import cx from 'classnames';

import styles from './side_panel_container.module.scss';
import SidePanel from './side_panel';
import Overlay from 'components/core/overlay';

export default ({ children, rightPanelContent, overlay = false, blueTheme = false }) => {
  const overlayClasses = cx(styles.overlay, { [styles.visible]: overlay });
  const contentClasses = cx(styles.content, { [styles.blueTheme]: blueTheme });

  return (
    <div className={styles.container}>
      <Overlay
        type="fixed"
        className={overlayClasses}
      />
      <SidePanel blueTheme={blueTheme}>
        { children }
      </SidePanel>
      <div className={contentClasses}>
        { rightPanelContent }
      </div>
    </div>
  );
};
