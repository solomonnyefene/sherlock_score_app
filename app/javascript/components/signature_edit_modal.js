import Button from './button_with_icon';
import Modal from 'react-modal';
import React from 'react';
import TextEditor from '../features/emails/components/show/content/text_editor';

// Public: Display the form to edit an email signature in a modal.
//
//         We want a way of creating and editing an email signature as a modal
//         element.
//
// content_raw - An Object in the format used by DraftJS representing the
//               current content of the signature.
// id          - String ID of the email signature. Will be undefined if this
//               is a new signature.
// onClose     - A Function to call when responding to a request to close the
//               modal. It is responsible for mutating the state in the calling
//               component.
// onSave      - A Function to run when saving the signature. Requires an object
//               that contains:
//               :emailSignature - An Object representing the signature.
//               :id             - A String ID for the signature we are
//                                 updating. Optional.
//               :userId         - A String the ID of the user that we are
//                                 creating the email signature for. Optional.
// open        - A Boolean representing the visible state of the modal.
// user        - Object containing the associated user details,
//               :email - A String for the email address of the user.
//               :id    - A String ID of the user.
//
// Returns React.Node
export const SignatureEditModal = ({
  content_raw,
  id,
  onClose,
  onSave,
  open,
  user: { email = '', id: userId } = {},
}) => {
  const [content, setContent] = React.useState(content_raw);
  const onClick = () => {
    onSave({ emailSignature: content, id, userId });
    onClose();
  };

  return (
    <Modal
      className="bg-white w-4/5 border border-solid border-gray-300 p-5 rounded-sm"
      isOpen={open}
      onRequestClose={onClose}
      overlayClassName="fixed flex justify-center items-center inset-0 bg-black-transparent"
    >
      <h1 className="text-base font-bold mb-4">
        Editing {email}
        's signature
      </h1>
      <TextEditor content={content_raw} noTitle onChange={setContent} />
      <div className="flex items-end justify-end mt-4">
        <Button className="mr-4" onClick={onClose} variant="grey">
          Cancel
        </Button>
        <Button variant="primary" onClick={onClick}>
          {id ? 'Update' : 'Save'}
        </Button>
      </div>
    </Modal>
  );
};
