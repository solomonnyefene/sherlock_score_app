import React from 'react';
import isString from 'lodash/isString';

import styles from './icon_text.module.scss';

const IconText = ({ icon, text }) => {
  const iconElement = isString(icon) ? <i className={icon} /> : icon;

  return (
    <div className={ styles.container }>
      {icon && (
        <div className={ styles.icon }>
          { iconElement }
        </div>
      )}
      {text && (<div>{ text }</div>)}
    </div>
  )
}

export default IconText;
