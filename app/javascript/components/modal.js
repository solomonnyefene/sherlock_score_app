import Button from "components/button_with_icon.js";
import OutsideClickHandler from "react-outside-click-handler";
import React, { useEffect } from "react";
import ReactDOM from "react-dom";
import classNames from "classnames";
import styles from "./modal.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes } from "start_up/FontAwesome";

const RootModalElement = ({ children }) => {
  const AppRoot = document.getElementById("app-root");
  const elementRoot = document.createElement("div");
  const didUnmount = () =>
    setTimeout(() => AppRoot.removeChild(elementRoot), 400);
  const didUpdate = () => {
    AppRoot.appendChild(elementRoot);
    return didUnmount;
  };

  useEffect(didUpdate, []);

  return ReactDOM.createPortal(children, elementRoot);
};

const Modal = ({ actions = [], body, onClose, opened, title = undefined }) =>
  opened && (
    <RootModalElement>
      <div className={styles.backDrop}>
        <div className={styles.container}>
          <OutsideClickHandler onOutsideClick={onClose}>
            <article
              className={classNames(styles.modal, {
                [styles.open]: opened
              })}
            >
              <header className={styles.header}>
                {title && <h2 className={styles.title}>{title}</h2>}
                <div className={styles.close}>
                  <button onClick={onClose}>
                    <FontAwesomeIcon icon={faTimes} />
                  </button>
                </div>
              </header>
              <section className={styles.body}>{body}</section>
              <footer className={styles.footer}>
                {actions.map((action, index) => (
                  <Button key={index} {...action} />
                ))}
              </footer>
            </article>
          </OutsideClickHandler>
        </div>
      </div>
    </RootModalElement>
  );

export default Modal;
