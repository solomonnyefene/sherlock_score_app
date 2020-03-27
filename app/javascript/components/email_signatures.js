import React, { useState } from 'react';
import Table from './email_signature_table';
import TitleSubtitle from './title_subtitle';
import api from '../api';
import { EmailSettingsHeader } from './email_settings_header';
import { SignatureEditModal } from './signature_edit_modal';
import { useQuery } from 'react-query';

// Public: Display a table with all Gmail connected users and their
//         signatures.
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
export const Signatures = ({ signatures }) => {
  const [user, setUser] = useState();

  return (
    <>
      <SignatureEditModal
        email={user?.email}
        id={user?.id}
        onClose={() => setUser(null)}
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
  const { data: { signatures = [] } = {} } = useQuery('email_signatures', () =>
    api.get('/app/email_signatures')
  );

  return <Signatures {...props} signatures={signatures} />;
};

export default WithData;
