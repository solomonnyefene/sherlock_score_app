import React from 'react';

import styles from 'components/banner.scss';

export default ({ title, subtitle, icon, color, onClick }) => (
  <div className={styles.container} onClick={onClick}>
    <div className={styles.stripe} style={{backgroundColor: color}} />
    <div className={styles.icon}>
      {icon}
    </div>
    <div className={styles.title}>
      {title}
    </div>
    <div className={styles.subtitle}>
      {subtitle}
    </div>
    <div className={styles.arrow} />
  </div>
);
