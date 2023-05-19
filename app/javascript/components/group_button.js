import React from 'react';
import classnames from 'classnames';
import styles from './group_button.module.scss';
import { noop } from 'lodash';

export default ({ buttons, onClick = noop, value, className }) => (
  <ul className={classnames(styles.list, className)}>
    {buttons.map(_button => (
      <li className={styles.item} key={_button.value}>
        <button
          className={classnames(styles.button, {
            [styles.active]: _button.value === value
          })}
          children={_button.title}
          onClick={() => {
            onClick(_button.value);
          }}
          data-testid="btn"
        />
      </li>
    ))}
  </ul>
);
