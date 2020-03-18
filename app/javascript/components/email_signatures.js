import api from '../api';
import Button from './button_with_icon';
import React, { useState } from 'react';
import Table from './email_signature_table';
import TitleSubtitle from '../features/emails/components/settings/title_subtitle';
import { EmailSettingsHeader } from './email_settings_header';
import { useQuery } from 'react-query';

export const Signatures = ({ members, onSubmit }) => {
  const [signatures, setSignatures] = useState(members);
  const handleSubmit = () => onSubmit(signatures);
  const onContentChange = React.useCallback(({ id, content }) => {
    setSignatures(prev =>
      prev.map(user => {
        if (user.id === id) {
          user.signature = { ...content };
        }

        return user;
      })
    );
  }, []);

  return (
    <>
      <EmailSettingsHeader />
      <div className="flex flex-col items-center w-full">
        <div className="flex flex-col items-center w-11/12">
          <div className="bg-white border border-gray-400 border-solid mt-8 shadow-md w-full">
            <div className="flex justify-between items-center px-10 pb-6">
              <TitleSubtitle
                title="Email signature"
                subtitle="Configure email signatures for your team"
              />
              <Button varienty="primary" onClick={handleSubmit}>
                Save changes
              </Button>
            </div>
            <Table data={members} onContentChange={onContentChange} />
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
