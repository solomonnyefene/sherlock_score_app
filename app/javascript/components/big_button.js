import React from 'react';
import classnames from 'classnames';

import Body from './body';
import theme from '../theme';
import styles from './big_button.module.scss';

const ComingSoonBadge = () => (
  <div
    css={{
      backgroundColor: theme.colors.accent,
      borderRadius: 3,
      padding: 3,
      position: 'absolute',
      right: '10%',
      top: '5%',
      zIndex: 10
    }}
  >
    <Body css={{ fontSize: 14, margin: 0 }}>Coming Soon</Body>
  </div>
);

export default ({ description, disabled, icon, onSelect, selected, title }) => (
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
      <Body css={{ color: theme.colors.darkText }}>{title}</Body>
      {description && (
        <Body css={{ color: theme.colors.lightText, fontSize: 14 }}>
          {description}
        </Body>
      )}
    </a>
  </div>
);
