import React from 'react';
import classnames from 'classnames';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import styles from './icon_toggle.module.scss';

export default ({ icons, active, onClick }) => (
  <div className={styles.container}>
    {icons.map((icon, index) => (
      <a
        key={icon.icon}
        onClick={() => onClick(index)}
        className={classnames({
          [styles.icon]: true,
          [styles.active]: index === active,
        })}
      >
        <FontAwesomeIcon icon={icon.icon} />
      </a>
    ))}
  </div>
);
