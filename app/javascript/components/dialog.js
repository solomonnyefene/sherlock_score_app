import Modal from './modal';
import React from 'react';
import { noop } from 'lodash';

export default ({
  message,
  onCancel = noop,
  onClose,
  onConfirm,
  opened,
  title,
}) => {
  const actions = [
    {
      onClick: () => {
        onClose();
        onConfirm();
      },
      text: 'Confirm',
      variant: 'primary',
    },
    {
      onClick: () => {
        onClose();
        onCancel();
      },
      text: 'Cancel',
      variant: 'normal',
    },
  ];

  const Body = () => <p>{message}</p>;

  return (
    <Modal
      data-testid="modal"
      actions={actions}
      body={<Body />}
      onClose={onClose}
      opened={opened}
      title={title}
    />
  );
};
