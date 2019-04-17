import React from "react";
import classnames from "classnames";
import styles from "./big_button.scss";

export default ({ selected, onSelect, title, description, icon, disabled }) => (
  <a
    className={classnames({
      [styles.container]: true,
      [styles.selected]: selected,
      [styles.disabled]: disabled
    })}
    onClick={e => {
      if (disabled) return;
      onSelect(e);
    }}
  >
    <div className={styles.icon}>{icon}</div>
    <p className={styles.title}>{title}</p>
    {description && <p className={styles.subtitle}>{description}</p>}
  </a>
);
