import React from 'react';
import classnames from 'classnames';
import styles from 'components/button_with_icon.scss';

const ButtonWithIcon = ({ children, className, disabled, ...props }) => {
  const classes = classnames(styles.button, className, {
    [styles.disabled]: disabled,
  });

  return <button className={classes} {...props}>{children}</button>;
}

export default ButtonWithIcon;
