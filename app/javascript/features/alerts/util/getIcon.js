import React from "react";
import SlackLogo from "features/alerts/assets/slack.svg";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import styles from "./getIcon.scss";
import classNames from "classnames";

const All = type => {
  switch (type) {
    case "score":
      return ["fas", "circle-notch"];
    case "new_users":
      return ["fas", "user-plus"];
    case "activation":
      return ["fas", "check-circle"];
    case "segment":
      return ["fas", "door-open"];
    case "email":
      return ["fas", "envelope"];
    case "realtime":
      return ["fas", "bolt"];
    case "daily":
      return ["fas", "calendar-alt"];
    case "custom":
      return ["fas", "cog"];
  }
};

const Component = ({ type, size }) => (
  <FontAwesomeIcon
    icon={All(type)}
    className={classNames(styles[size], styles[type])}
  />
);

const channel = type => {
  switch (type) {
    case "slack":
      return (
        <div className={styles.image}>
          <img src={SlackLogo} />
        </div>
      );
    case "email":
      return (
        <FontAwesomeIcon
          icon={All(type)}
          style={{
            fontSize: "18px",
            marginTop: "2px"
          }}
        />
      );
  }
};

export default {
  channel,
  All,
  Component
};
