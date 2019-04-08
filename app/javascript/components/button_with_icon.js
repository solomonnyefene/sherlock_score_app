import React from 'react';
import classnames from 'classnames';

import TooltipButton from 'components/core/tooltip_button';
import styles from 'components/button_with_icon.scss';

const ButtonWithIcon = ({children, className, disabled, tooltip, ...props}) => {
  const classes = classnames(styles.button, className, {
    [styles.disabled]: disabled,
  });
  console.log(tooltip)
  return (
    <button className={classes} {...props}>
      { children }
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
