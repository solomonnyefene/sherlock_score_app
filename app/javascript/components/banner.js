import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import styles from 'components/banner.module.scss';

export default ({ title, subtitle, icon, color, onClick }) => (
  <div className={styles.container} onClick={onClick} style={{borderRightColor: color}}>
    <div className={styles.icon}>
      <FontAwesomeIcon icon={icon} />
    </div>
    <div className={styles.title}>
      {title}
    </div>
    <div className={styles.subtitle}>
      {subtitle}
    </div>
    <div className={styles.arrow}>
      <FontAwesomeIcon icon={['far', 'angle-right']} />
    </div>
  </div>
);
