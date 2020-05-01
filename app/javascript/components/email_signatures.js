import React, { useState } from 'react';
import TitleSubtitle from './title_subtitle';
import api from '../api';
import { EmailSettingsHeader } from './email_settings_header';
import { SignatureEditModal } from './signature_edit_modal';
import { queryCache, useQuery, useMutation } from 'react-query';
import { track } from '../util/track';

// Public: Display a table with all Gmail connected users and their
//         signatures.
//
// onSave     - A Function to run when saving the signature.
//              Requires an object that contains
//
//              :emailSignature - An Object representing the signature.
//              :id             - A String ID for the signature we are
//                                updating. Optional
//              :userId         - A String the ID of the user that we are
//                                creating the email signature for. Optional.
// signatures - An Array of Object representing the signatures of all the
//              users who have connected their Gmail accounts.
//
//              :content_html - String, the signature rendered as HTML
//              :content_raw  - Object for the DraftJS representation of the
//                              signature.
//              :id           - String ID of the signature.
//              :user         - Object representing the user, eg.
//                              :email - String for the email of the user
//                              :id    - String ID of the user
//
// Returns React.Node
export const Signatures = ({ onSave, signatures }) => {
  const [currentSignature, setCurrentSignature] = useState();

  return (
    <>
      <SignatureEditModal
        {...currentSignature}
        onClose={() => setCurrentSignature(null)}
        onSave={onSave}
        open={Boolean(currentSignature)}
      />
      <EmailSettingsHeader />
      <div className="flex flex-col items-center w-full">
        <div className="flex flex-col w-11/12">
          <TitleSubtitle
            title="Email signature"
            subtitle="Configure email signatures for your team"
          />
          <div className="bg-white mt-5 shadow-md w-full">
            <table className="text-sm text-left w-full border border-gray-400 border-solid shadow">
              <thead>
                <tr className="bg-gray-200 uppercase border-solid border-gray-400 border-b">
                  <th className="w-1/3 p-4 h-auto leading-none border-0">
                    Team Member
                  </th>
                  <th className="p-4 h-auto leading-none border-0">
                    Email Signature
                  </th>
                </tr>
              </thead>
              <tbody>
                {signatures.map((signature, index) => (
                  <tr
                    className="border-b border-gray-400 border-solid"
                    key={index}
                  >
                    <td className="p-4 h-auto leading-none border-0">
                      {signature.user?.email}
                    </td>
                    <td className="p-4 h-auto leading-none border-0">
                      <div className="group">
                        {signature.content_html && (
                          <div
                            dangerouslySetInnerHTML={{
                              __html: signature.content_html,
                            }}
                          />
                        )}
                        <h1
                          className={[
                            'cursor-pointer text-sherlockBlue underline',
                            signature.content_html
                              ? 'opacity-0 group-hover:opacity-100 mt-2'
                              : '',
                          ].join(' ')}
                          onClick={() => setCurrentSignature(signature)}
                        >
                          {signature.id ? 'Edit' : 'Add'} signature
                        </h1>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

  const [save] = useMutation(
    ({ emailSignature, id, userId }) => {
      const payload = { content: emailSignature };

      return id
        ? api.put(`/app/email_signatures/${id}`, payload)
        : api.post(`/app/users/${userId}/email_signatures`, payload);
    },
    {
      onSuccess: () => {
        track('Email signature saved');
        queryCache.refetchQueries('emailSignatures');
      },
    }
  );

  return <Signatures {...props} onSave={save} signatures={signatures} />;
};

export default WithData;
