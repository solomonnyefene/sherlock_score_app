import React from 'react';
import classnames from 'classnames';
import styles from './big_button.scss';

export default ({ selected, onSelect, title, subtitle, icon }) => (
  <div className={classnames(styles.container, selected && styles.selected)}>
    <div className={styles.icon}>{icon}</div>
    <div className={styles.title}>{title}</div>
    {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
  </div>
)