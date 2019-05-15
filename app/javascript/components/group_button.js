import React, { useState } from "react";
import classnames from "classnames";
import styles from "./group_button.scss";
import { noop } from "lodash";

export default ({ buttons, onClick = noop }) => {
  const [selected, onSelect] = useState(buttons[0].title);

  return (
    <ul className={styles.list}>
      {buttons.map(({ title, value }) => (
        <li className={styles.item} key={title}>
          <button
            className={classnames(styles.button, {
              [styles.active]: selected === title
            })}
            children={title}
            onClick={() => {
              onSelect(title);
              onClick(value);
            }}
          />
        </li>
      ))}
    </ul>
  );
};
