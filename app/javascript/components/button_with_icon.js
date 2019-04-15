import React from 'react';
import classnames from 'classnames';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import TooltipButton from 'components/core/tooltip_button';
import styles from 'components/button_with_icon.scss';

const ButtonWithIcon = ({children, className, disabled, tooltip, icon, text, ...props}) => {
  const classes = classnames(styles.button, className, {
    [styles.disabled]: disabled,
  });
  const style = {
    justifyContent: icon ? 'flex-start' : 'center',
  }

  return (
    <button style={style} className={classes} {...props}>
      { icon && <FontAwesomeIcon className={styles.icon} icon={icon} /> }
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
