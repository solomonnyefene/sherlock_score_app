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
    <Modal isOpen={open} onRequestClose={onClose}>
      <div className="fixed flex top-0 left-0 w-screen h-screen bg-black-transparent">
        <div className="m-auto w-4/5 max-h-full overflow-y-auto bg-white rounded-md p-8">
          <h1 className="text-base font-bold mb-4">
            Editing {email}'s signature
          </h1>
          <TextEditor noTitle onChange={setContent} />
          <Button className="ml-auto mt-4" varienty="primary" onClick={onClick}>
            Update changes
          </Button>
        </div>
      </div>
    </Modal>
  );
};
