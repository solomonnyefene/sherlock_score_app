import React from 'react';
import classnames from 'classnames';
import Icon from 'components/icon'

import TooltipButton from 'components/core/tooltip_button';
import styles from 'components/button_with_icon.scss';

const ButtonWithIcon = ({children, className, disabled, tooltip, iconProps, text, ...props}) => {
  const classes = classnames(styles.button, className, {
    [styles.disabled]: disabled,
  });
  const style = {
    justifyContent: iconProps ? 'flex-start' : 'center',
  }

  return (
    <button style={style} className={classes} {...props}>
      { iconProps && <Icon className={styles.icon} {...iconProps} /> }
      { text ? <span>{text}</span> : children }
      { tooltip && (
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
}

export default ButtonWithIcon;
