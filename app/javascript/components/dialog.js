import React from 'react'
import Modal from './modal'
import { noop } from "lodash"

export default ({ opened, title, message, onConfirm, onCancel = noop, onClose }) => {
    const actions = [
      {
        varienty: "primary",
        text: "Confirm",
        onClick: () => {
          onClose()
          onConfirm()
        }
      },
      {
        varienty: "normal",
        text: "Cancel",
        onClick: () => {
          onClose()
          onCancel()
        }
      }
    ];
  
    const Body = () => <p>{message}</p>;
  
    return (
      <Modal
        opened={opened}
        onClose={onClose}
        title={title}
        body={<Body />}
        actions={actions}
      />
    );
  };
