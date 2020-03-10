import Button from './button_with_icon';
import Icon from './core/icon';
import React, { useState } from 'react';
import Select from './km_select';
import api from '../api';
import { useQuery } from 'react-query';

// Public: Display the owner name and provide a way to modify the
//         configuration of the value.
//
//         We want a way of displaying the owner associated to an account
//         or user.
//
// accountId - A String for the ID of the account we fetch the list of
//             users for the manual select.
// name      - A String for the name of the owner.
// nameTrait - A String for the name of the trait being used to populate
//             the owner name.
//
// Return React.Node
export const OwnerName = ({ accountId, name, nameTrait }) => {
  const [visible, setVisible] = React.useState(false);
  const [showSelect, setShowSelect] = React.useState(false);
  const [userSelected, setUserSelected] = useState(0);

  const fetchData = (key, { accountId }) =>
    api.get(`/accounts/${accountId}/accounts_users`);

  const { data: { accounts_users: accountUsers = [] } = {}, error } = useQuery(
    ['accountUsers', { accountId }],
    fetchData
  );

  const allUsers = accountUsers.map(user => ({
    name: user.name || user.email,
    key: user.id
  }));

  return (
    <div className="relative">
      <div className="border-solid border-b border-gray-300 px-6 py-4 flex flex-1 justify-between">
        <p>Owner</p>
        <div className="flex">
          <p className="font-bold mr-2">{name}</p>
          <button
            className="outline-none focus:outline-none"
            onClick={() => setVisible(!visible)}
          >
            <Icon className="text-sherlockBlue" icon={Icon.EDIT} />
          </button>
        </div>
      </div>
      <div
        className={[
          !visible ? 'opacity-0' : 'opacity-100',
          'absolute right-0',
          'bg-white',
          'border border-gray-400 border-solid rounded',
          'mr-1 p-4 -mt-1',
          'shadow-lg',
          'transition-opacity ease-in-out duration-300',
          'w-4/5',
          'z-50'
        ].join(' ')}
      >
        <h4 className="text-base font-bold mb-4">Edit Owner</h4>
        <form>
          <label className="flex mb-4">
            <input
              onClick={() => setShowSelect(false)}
              defaultChecked
              name="trait"
              type="radio"
              value="manual"
            />
            <div className="ml-2">
              <p className="text-sm">Automatically set by trait</p>
              <p className="text-xs mt-1">
                Currently set by trait <strong>{nameTrait}</strong>
              </p>
            </div>
          </label>
          <label className="flex mb-4">
            <input
              onClick={() => setShowSelect(true)}
              name="trait"
              type="radio"
              value="manual"
            />
            <div className="ml-2">
              <p className="text-sm">Manually select an owner</p>
              {showSelect && (
                <div className="py-2">
                  <Select
                    options={allUsers}
                    onChange={({ key }) => setUserSelected(key)}
                    value={userSelected}
                    defaultLabel="Select an owner"
                  />
                </div>
              )}
            </div>
          </label>
          <div className="flex justify-end items-center">
            <p
              className="mr-4 cursor-pointer"
              onClick={() => setVisible(false)}
            >
              Cancel
            </p>
            <Button varienty="primary" onClick={() => setVisible(false)}>
              Update
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
