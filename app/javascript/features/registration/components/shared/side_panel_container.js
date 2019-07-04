import React from 'react';

import styles from './side_panel_container.module.scss';
import SidePanel from './side_panel';

export default props => (
  <div className={styles.container}>
    <SidePanel>
      <img src={props.img} />
    </SidePanel>
    <div className={styles.content}>
      { props.children }
    </div>
  </div>
);
