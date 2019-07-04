import classnames from "classnames";
import MaterialIcon from "material-icons-react";
import React from "react";

import styles from "./error.module.scss";

const Error = ({ message, className }) => (
  <div className={classnames(styles.error, className)}>
    <span className={styles.icon}>
      <MaterialIcon icon="error" size={20} />
    </span>
    <span>{message}</span>
  </div>
);

export default Error;
