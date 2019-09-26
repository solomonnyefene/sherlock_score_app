import classnames from 'classnames';
import MaterialIcon from 'material-icons-react';
import React from 'react';

import styles from './success.module.scss';

const Success = ({ message, className }) => (
  <div className={classnames(styles.success, className)}>
    <span className={styles.icon}>
      <MaterialIcon icon="check_circle" size={20} />
    </span>
    <span>{message}</span>
  </div>
);

export default Success;
