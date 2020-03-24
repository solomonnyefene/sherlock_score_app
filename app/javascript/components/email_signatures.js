import api from '../api';
import Button from './button_with_icon';
import OutsideClickHandler from 'react-outside-click-handler';
import Popup from 'components/popup';
import React, { useState } from 'react';
import Table from './email_signature_table';
import TextEditor from '../features/emails/components/show/content/text_editor';
import TitleSubtitle from './title_subtitle';
import { EmailSettingsHeader } from './email_settings_header';
import { useQuery } from 'react-query';

// Public: Display a table with all gmail connected members and their signatures, and
//         provide an editor to edit their signatures content.
//
// members         - An Array of Object representing the gmail connected members mapped
//                   to be used with table component. ie.
//{
//                   :member_id        - String for the id of the member
//                   :member_email     - String for the email of the member
//                   :member_signature - Output object from text editor
//                                       component of the member signature
//
// onSubmit        - A function to call when clicking on update button. It requires
//                   an object representing the new signatures as its argument. ie.
//
//                   :member_id        - String for the id of the member
//                   :member_email     - String for the email of the member
//                   :member_signature - Output object from text editor
//                                       component of the member signature
//
// Returns React.Node
export const Signatures = ({ members, onSubmit = () => {} }) => {
  const [signatures, setSignatures] = useState({});
  const [memberId, setMemberId] = useState();
  const handleSubmit = () => onSubmit(signatures);
  const onContentChange = ({ id, content }) => {
    setSignatures(prev => ({
      ...prev,
      [id]: content
    }));
  };
  const handleSignatureUpdate = () => {
    const { signature } = getMember(memberId);
    onSubmit(signature);
    setMemberId(null);
  };

  const getMember = id => members.find(member => member.id === id) || {};

  return (
    <>
      <Popup open={Boolean(memberId)}>
        <div className="fixed flex top-0 left-0 w-screen h-screen bg-black-transparent">
          <OutsideClickHandler
            onOutsideClick={() => setMemberId(null)}
            display="contents"
          >
            <div className="m-auto w-4/5 max-h-full overflow-y-auto bg-white rounded-md p-8">
              <h1 className="text-base font-bold mb-4">
                Editing {getMember(memberId).email || ''}'s signature
              </h1>
              <TextEditor
                noTitle
                onChange={content => onContentChange({ id: memberId, content })}
              />
              <Button
                className="ml-auto mt-4"
                varienty="primary"
                onClick={handleSignatureUpdate}
              >
                Update changes
              </Button>
            </div>
          </OutsideClickHandler>
        </div>
      </Popup>
      <EmailSettingsHeader />
      <div className="flex flex-col items-center w-full">
        <div className="flex flex-col items-center w-11/12">
          <div className="bg-white border border-gray-400 border-solid mt-8 shadow-md w-full">
            <div className="flex justify-between items-center px-10 pb-10">
              <TitleSubtitle
                title="Email signature"
                subtitle="Configure email signatures for your team"
              />
              <Button varienty="primary" onClick={handleSubmit}>
                Save changes
              </Button>
            </div>
            <Table data={members} setMemberId={setMemberId} />
          </div>
        </div>
      </div>
    </>
  );
};

const getMembers = () =>
  api.get('/app/connection_authorizations/google-oauth2/connected_users');

const WithData = props => {
  const { data: { connected_users: connectedUsers = [] } = {} } = useQuery(
    'connected_users/google-oauth2',
    getMembers
  );

  const members = connectedUsers.map(user => ({
    id: user.id,
    email: user.email,
    signature: undefined
  }));

  return <Signatures {...props} members={members} />;
};

export default WithData;
