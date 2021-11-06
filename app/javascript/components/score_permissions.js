import api from '../api';
import Loading from './loading_dots';
import React, { useState } from 'react';
import { useQuery } from 'react-query';

const INPUT_FIELDS = [
  { label: 'No access', value: 'no_access' },
  { label: 'Can view profile', value: 'view_profile' },
  { label: 'Can view and edit profile', value: 'view_edit_profile' },
];

// Public: Display a table with all users emails and their permissions and a table of
//         options to update it.
//
// users  - An Array containing users details as an Object in the following format:
//          :id         - A String Id of the user.
//          :email      - A String for the email address of the user.
//          :permission - A String representing the permission option to be checked.
//
// onSave - A Function to run when saving the permission.
//          Requires an object that contains:
//          :user_id      - A Integer representing the member id to be changed.
//          :permission - A String representing  the permission.
//
// Returns React.Node
export const ScorePermissions = ({ users, score, account }) => {
  const handleSelect = (e) => {
    const id = e.target.id;
    const email = e.target.email;
    const permission = e.target.value;
    console.log('THIS IS SELECTED', id);
    console.log('THIS IS SELECTED', permission);

    api
      .post(`/accounts/${account.id}/accounts_users/${id}/score_permissions`, {
        permission: permission,
        score_id: score.id,
      })
      .then((response) => {
        console.log('THESE ARE USERS', response);
        if (response.status == 200) {
          setUsers(response.users);
        }
      });
  };
  const [users_accounts, setUsers] = useState(users);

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
            {users_accounts.map(
              ({
                id,
                email,
                score_permissions,
                role,
                permission = 'no_access',
              }) => {
                var score_permisison = score_permissions.find((element) => {
                  return element['score_id'] == score.id;
                });
                return (
                  <tr
                    className="border-b border-gray-400 border-solid"
                    key={id}
                  >
                    <td className="h-auto p-4 leading-none border-0">
                      {email}
                    </td>
                    {INPUT_FIELDS.map(({ value }, index) => {
                      if (value == 'view_edit_profile' && role == 'Member') {
                        return false;
                      }
                      return (
                        <td
                          className="h-auto p-4 leading-none border-0"
                          key={index}
                        >
                          <input
                            className="cursor-pointer"
                            type="radio"
                            value={value}
                            name={email}
                            id={id}
                            defaultChecked={score_permisison[value]}
                            onChange={handleSelect}
                          />
                        </td>
                      );
                    })}
                  </tr>
                );
              }
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const WithData = ({ account, score, ...props }) => {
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
    <ScorePermissions
      {...props}
      users={accounts_users}
      score={score}
      account={account}
    />
  );
};

export default WithData;
