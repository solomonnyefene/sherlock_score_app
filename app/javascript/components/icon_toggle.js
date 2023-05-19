import React from 'react';
import classnames from 'classnames';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import styles from './icon_toggle.module.scss';

export default ({icons, active, onClick}) => {
  function handleClick(index, onClick){
    return  ()=>onClick(index)
  }

   return (
    <div className={styles.container}>
    {icons.map((icon, index) => (
      <a
        data-testid="link"
        key={`${icon.icon} ${index}`}
        onClick={()=>handleClick(index, onClick)}
        className={classnames({
          [styles.icon]: true,
          [styles.active]: index === active
        })}
      >
        <FontAwesomeIcon icon={icon.icon} />
      </a>
    ))}
  </div>
   )
}
