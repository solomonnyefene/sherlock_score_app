import React from "react";
import { percentage } from "util/format";
import styles from "./tooltip.module.scss";

const Tooltip = (props = {}) => {
  if (!props.payload.length) {
    return null;
  }
  const [
    {
      payload: { daysAgo, adoptionRate }
    }
  ] = props.payload;

  return (
    <div className={styles.tooltip}>
      <h6>{daysAgo}</h6>
      <p>Adoption rate: {percentage(adoptionRate)}</p>
    </div>
  );
};

export default Tooltip;
