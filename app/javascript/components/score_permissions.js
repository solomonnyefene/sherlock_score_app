import api from '../api';
import Loading from './loading_dots';
import React from 'react';
import { useQuery } from 'react-query';

const INPUT_FIELDS = [
  { label: 'No access', value: 'no-access' },
  { label: 'Can view profile', value: 'view-profile' },
  { label: 'Can view and edit profile', value: 'view-edit-profile' },
];

// Public: Display a table with all users emails and their permissions and a table of
//         options to update it.
//
// users  - An Array containing users details as an Object in the following format:
//          :id         - A String Id of the user.
//          :email      - A String for the email address of the user.
//          :permission - A String representing the permission option to be checked.
//
// onSave - A Function to run when saving the signature.
//          Requires an object that contains:
//          :email      - A String representing the member email to be changed.
//          :permission - A String representing  the permission.
//
// Returns React.Node
export const ScorePermissions = ({ users, onSave }) => {
  const handleSelect = (e) => {
    const email = e.target.name;
    const permission = e.target.value;
    onSave({ email, permission });
  };

  return (
    <div className="flex flex-col w-full">
      <h1 className="text-xl font-bold text-black">Members</h1>
      <div className="w-full mt-5 bg-white shadow-md">
        <table className="w-full text-sm text-left border border-gray-400 border-solid shadow">
          <thead>
            <tr className="uppercase bg-gray-200 border-b border-gray-400 border-solid">
              <th className="w-1/3 h-auto p-4 leading-none border-0">Name</th>
              {INPUT_FIELDS.map(({ label }, index) => (
                <th className="h-auto p-4 leading-none border-0" key={index}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(({ id, email, permission = 'no-access' }) => (
              <tr className="border-b border-gray-400 border-solid" key={id}>
                <td className="h-auto p-4 leading-none border-0">{email}</td>
                {INPUT_FIELDS.map(({ value }, index) => (
                  <td className="h-auto p-4 leading-none border-0" key={index}>
                    <input
                      className="cursor-pointer"
                      type="radio"
                      value={value}
                      name={email}
                      defaultChecked={permission === value}
                      onChange={handleSelect}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const WithData = ({ account, ...props }) => {
  const {
    data: { accounts_users = [] } = {},
    status,
  } = useQuery('accountsUsers', () =>
    api.get(`/accounts/${account.id}/accounts_users`)
  );

  if (status === 'loading') {
    return (
      <div className="mt-6">
        <Loading small />
      </div>
    );
  }

  return (
    <ScorePermissions {...props} users={accounts_users} onSave={console.log} />
  );
};

export default WithData;
