import React, { useState } from 'react';
import Table from './email_signature_table';
import TitleSubtitle from './title_subtitle';
import api from '../api';
import { EmailSettingsHeader } from './email_settings_header';
import { SignatureEditModal } from './signature_edit_modal';
import { queryCache, useQuery, useMutation } from 'react-query';

// Public: Display a table with all Gmail connected users and their
//         signatures.
//
// onCreate   - A Function to run when creating a new signature.
//              Requires an object that contains
//
//              :emailSignature - An Object representing the signature.
//              :userId         - A String the ID of the user that we are
//                                creating the email signature for.
//
// signatures - An Array of Object representing the signatures of all the
//              users who have connected their Gmail accounts.
//
//              :content_html - String, the signature rendered as HTML
//              :content_raw  - Object for the DraftJS representation of the
//                              signature.
//              :email        - String for the email of the user
//              :id           - String for the ID of the user
//
// Returns React.Node
export const Signatures = ({ onCreate, signatures }) => {
  const [user, setUser] = useState();

  return (
    <>
      <SignatureEditModal
        email={user?.email}
        id={user?.id}
        onClose={() => setUser(null)}
        onCreate={onCreate}
        open={Boolean(user?.id)}
      />
      <EmailSettingsHeader />
      <div className="flex flex-col items-center w-full">
        <div className="flex flex-col w-11/12">
          <TitleSubtitle
            title="Email signature"
            subtitle="Configure email signatures for your team"
          />
          <div className="bg-white mt-5 shadow-md w-full">
            <Table data={signatures} setUser={setUser} />
          </div>
        </div>
      </div>
    </>
  );
};

const WithData = (props) => {
  const { data: { signatures = [] } = {} } = useQuery('emailSignatures', () =>
    api.get('/app/email_signatures')
  );

  const [createSignature] = useMutation(
    ({ emailSignature, userId }) =>
      api.post(`/app/users/${userId}/email_signatures`, {
        content: emailSignature,
      }),
    {
      onSuccess: () => queryCache.refetchQueries('emailSignatures'),
    }
  );

  return (
    <Signatures {...props} onCreate={createSignature} signatures={signatures} />
  );
};

export default WithData;
