import api from '../api';
import React, { useState } from 'react';
import Table from './email_signature_table';
import TitleSubtitle from './title_subtitle';
import { EmailSettingsHeader } from './email_settings_header';
import { SignatureEditModal } from './signature_edit_modal';
import { useQuery } from 'react-query';

// Public: Display a table with all Gmail connected users and their
//         signatures. Also provides an editor to edit their signatures.
//
// users  - An Array of Object representing the Gmail connected users
//          to be used with the table component. ie.
//
//          :email     - String for the email of the user
//          :id        - String for the ID of the user
//          :signature - Output object from text editor component
//                       of the user signature
//
// Returns React.Node
export const Signatures = ({ users }) => {
  const [signatures, setSignatures] = useState({});
  const [memberId, setMemberId] = useState();

  const { email } = users.find((member) => member.id === memberId) || {};

  return (
    <>
      <SignatureEditModal
        email={email}
        id={memberId}
        onClose={() => setMemberId(null)}
        open={Boolean(memberId)}
      />
      <EmailSettingsHeader />
      <div className="flex flex-col items-center w-full">
        <div className="flex flex-col items-center w-11/12">
          <div className="bg-white border border-gray-400 border-solid mt-8 shadow-md w-full">
            <div className="flex justify-between items-center px-10 pb-10">
              <TitleSubtitle
                title="Email signature"
                subtitle="Configure email signatures for your team"
              />
            </div>
            <Table data={users} setMemberId={setMemberId} />
          </div>
        </div>
      </div>
    </>
  );
};

const getUsers = () =>
  api.get('/app/connection_authorizations/google-oauth2/connected_users');

const WithData = (props) => {
  const { data: { connected_users: connectedUsers = [] } = {} } = useQuery(
    'connected_users/google-oauth2',
    getUsers
  );

  const users = connectedUsers.map(({ email, id }) => ({
    email,
    id,
    signature: undefined,
  }));

  return <Signatures {...props} users={users} />;
};

export default WithData;
