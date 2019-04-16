import React from "react";
import Success from "./success";
import Failure from "./error";
import classnames from "classnames";
import styles from "./index.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useAlert } from 'react-alert'
import {
  faTimes,
  faCheck,
  faExclamation,
  faTimesCircle
} from "start_up/FontAwesome";

const getIcon = {
  success: faCheck,
  error: faTimesCircle,
  info: faExclamation
};

const AlertTemplate = ({ options, message, close }) => {
  return (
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
};

export default {
  Success,
  Failure,
  AlertTemplate,
  useNotification: useAlert,
};
