import React from 'react';
import classNames from 'classnames';
import styles from './input.module.scss';
import NumberFormat from 'react-number-format';

export default ({ className, type, ...base }) =>
  type === 'number' ? (
    <NumberFormat className={classNames(styles.scope, className)} {...base} />
  ) : (
    <input
      type={type}
      className={classNames(styles.scope, className)}
      {...base}
    />
  );
