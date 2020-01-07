import React from 'react';
import classnames from 'classnames';
import styles from './big_button.module.scss';

const ComingSoonBadge = () => (
  <div
    css={{
      position: 'absolute',
      backgroundColor: '#f2e335',
      borderRadius: '3px',
      zIndex: 10,
      padding: '3px',
      fontSize: '14px',
      right: '10%',
      top: '5%'
    }}
  >
    Coming Soon
  </div>
);

export default ({ selected, onSelect, title, description, icon, disabled }) => (
  <div css={{ position: 'relative' }}>
    {disabled && <ComingSoonBadge />}
    <a
      className={classnames(styles.container, {
        [styles.selected]: selected,
        [styles.disabled]: disabled
      })}
      onClick={e => !disabled && onSelect(e)}
    >
      {icon && <div className={styles.icon}>{icon}</div>}
      <p className={styles.title}>{title}</p>
      {description && <p className={styles.subtitle}>{description}</p>}
    </a>
  </div>
);
