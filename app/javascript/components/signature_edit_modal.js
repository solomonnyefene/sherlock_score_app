import Button from './button_with_icon';
import Modal from 'react-modal';
import React from 'react';
import TextEditor from '../features/emails/components/show/content/text_editor';

export const SignatureEditModal = ({ email = '', id, onClose, open }) => {
  const [content, setContent] = React.useState();

  const onClick = () => {
    console.log(content);
    onClose();
  };

  return (
    <Modal
      isOpen={open}
      onRequestClose={onClose}
      className="bg-white w-4/5 border border-solid border-gray-300 p-5 rounded-sm"
      overlayClassName="fixed flex justify-center items-center inset-0 bg-black-transparent"
    >
      <h1 className="text-base font-bold mb-4">Editing {email}'s signature</h1>
      <TextEditor noTitle onChange={setContent} />
      <div className="flex items-end justify-end mt-4">
        <Button
          className="mr-4"
          varienty="grey"
          key="breakdown-cancel-filter"
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button varienty="primary" onClick={onClick}>
          Update changes
        </Button>
      </div>
    </Modal>
  );
};
