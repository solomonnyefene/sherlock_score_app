import React from 'react';
import classnames from 'classnames';

import Body from './body';
import theme from '../theme';
import styles from './big_button.module.scss';

const Badge = ({ title, ...props }) => (
  <div
    css={{
      borderRadius: 3,
      padding: '4px 10px',
      position: 'absolute',
      right: '10%',
      top: '5%',
      zIndex: 10
    }}
    {...props}
  >
    <Body css={{ fontSize: 14, margin: 0 }} strong>
      {title}
    </Body>
  </div>
);

const ComingSoonBadge = () => (
  <Badge
    css={{
      backgroundColor: theme.colors.darkText,
      color: theme.colors.invertedText,
      pointerEvents: 'none'
    }}
    title="Coming Soon"
  />
);

const PremiumBadge = () => (
  <Badge
    css={{ backgroundColor: theme.colors.accent, pointerEvents: 'none' }}
    title="Premium"
  />
);

export default ({ badge, description, icon, onSelect, selected, title }) => (
  <div css={{ position: 'relative' }}>
    {badge && (badge === 'premium' ? <PremiumBadge /> : <ComingSoonBadge />)}
    <a
      className={classnames(styles.container, {
        [styles.selected]: selected,
        [styles.disabled]: badge && badge === 'coming-soon'
      })}
      onClick={e => {
        (!badge || badge !== 'coming-soon') && onSelect(e);
      }}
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
