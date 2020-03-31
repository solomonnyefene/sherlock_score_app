import React from 'react';
import classnames from 'classnames';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import TooltipButton from 'components/core/tooltip_button';
import styles from 'components/button_with_icon.module.scss';

export const VARIENTY_BUTTON = {
  outline: 'outline',
  primary: 'primary',
  second: 'second',
  danger: 'danger',
  grey: 'grey',
};

const ButtonWithIcon = ({
  children,
  className,
  disabled,
  tooltip,
  icon,
  iconColor = '#000',
  text,
  variant,
  ...props
}) => {
  const classes = classnames(styles.button, className, {
    [styles.disabled]: disabled,
    [styles[variant]]: true,
    [styles.withIcon]: icon && (children || text),
  });

  const style = {
    justifyContent: icon ? 'flex-start' : 'center',
  };

  return (
    <button style={style} className={classes} {...props}>
      {icon && (
        <FontAwesomeIcon
          className={styles.icon}
          icon={icon}
          color={iconColor}
        />
      )}
      {text ? <span>{text}</span> : children}
      {tooltip && (
        <TooltipButton
          size="minimal"
          theme="transparent"
          placement="below"
          title={tooltip}
          additionalClassNames={styles.tooltipBtn}
        />
      )}
    </button>
  );
};

export default ButtonWithIcon;
