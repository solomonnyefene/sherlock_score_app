import React, { Fragment } from "react";
import styles from "./slack_preview.scss";

export default ({ text, edit }) => {
  const renderTraits = () => {
    return null;
  };

  const renderFields = () => {
    return edit
      ? renderTraits()
      : (
        <div
          className={styles.text}
          dangerouslySetInnerHTML={{
            __html: text
          }}
        />
      );
  };

  return (
    <Fragment>
      {renderFields()}
    </Fragment>
  );
};