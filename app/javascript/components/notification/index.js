import classnames from 'classnames';
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useAlert } from 'react-alert';

import {
  faCheck,
  faExclamation,
  faTimes,
  faTimesCircle
} from 'start_up/FontAwesome';
import Failure from './error';
import styles from './index.module.scss';
import Success from './success';

const getIcon = {
  error: faTimesCircle,
  info: faExclamation,
  success: faCheck
};

const AlertTemplate = ({ options, message, close }) => (
  <div className={classnames(styles.box, styles[options.type])}>
    <div>
      <span className={styles.icon}>
        <FontAwesomeIcon icon={getIcon[options.type]} />
      </span>
      <span>{message}</span>
    </div>
    <button className={styles.button} onClick={close}>
      <FontAwesomeIcon icon={faTimes} />
    </button>
  </div>
);

export default {
  AlertTemplate,
  Failure,
  Success,
  useNotification: useAlert
};
