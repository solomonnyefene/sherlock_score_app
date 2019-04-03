import React from 'react';
import classnames from 'classnames';
import styles from './big_button.scss';

export default ({ selected, onSelect, title, description, icon }) => (
  <a
    className={classnames(styles.container, selected && styles.selected)}
    onClick={onSelect}
  >
    <div className={styles.icon}>{icon}</div>
    <p className={styles.title}>{title}</p>
    {description && <p className={styles.subtitle}>{description}</p>}
  </a>
)