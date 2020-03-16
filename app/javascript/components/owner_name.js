import Button from './button_with_icon';
import Icon from './core/icon';
import React from 'react';
import Select from './km_select';
import api from '../api';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from 'react-query';

// Public: Display the owner name and provide a way to modify the
//         configuration of the value.
//
//         We want a way of displaying the owner associated to an account
//         or user.
//
//         This also renders the owner configuration form in a modal. From
//         there we allow users to switch between either automatic assignment
//         of the owner via a trait or to manually set the owner trait from
//         a list of Sherlock users.
//
// name      - A String for the name of the owner.
// nameTrait - A String for the name of the trait being used to populate
//             the owner name.
// onSubmit  - A function to call when submitting the form. It requires
//             an object representing the owner as its argument, which
//             takes the form:
//
//             :owner - An object representing the owner, with the form:
//
//                :id    - A String ID of the owner to associate with the user.
//                :trait - A String representing the source of the owner
//                         trait, either automatic or manual.
//
// users     - An array of objects representing the users in the format
//             expected by the `select` component. ie.
//
//             :key   - String ID for the owner.
//             :label - String representing the owner, either name or email.
//
// Return React.Node
export const OwnerName = ({ name, nameTrait, onSubmit, users = [] }) => {
  const [id, setId] = React.useState();
  const [trait, setTrait] = React.useState('automatic');
  const [visible, setVisible] = React.useState(false);

  const save = event => {
    event.preventDefault();
    onSubmit({ owner: { id, trait } });
  };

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
        <form onSubmit={save}>
          <label className="flex mb-4">
            <input
              disabled={!nameTrait}
              checked={trait === 'automatic'}
              name="trait"
              onChange={() => setTrait('automatic')}
              type="radio"
            />
            <div className="ml-2">
              <p
                className={[!nameTrait ? 'text-gray-400' : '', 'text-sm'].join(
                  ' '
                )}
              >
                Automatically set by trait
              </p>
              {!nameTrait ? (
                <Link
                  to="/sherlock-settings/owners"
                  className="text-xs block mt-2 font-bold text-sherlockBlue"
                >
                  Set up an owner trait to use this setting
                </Link>
              ) : (
                <p className="text-xs mt-1">
                  Currently set by trait <strong>"{nameTrait}"</strong>
                  <Link to="/sherlock-settings/owners">
                    <Icon className="text-black ml-1" icon={Icon.COG} />
                  </Link>
                </p>
              )}
            </div>
          </label>
          <label className="flex mb-4">
            <input
              checked={trait === 'manual'}
              name="trait"
              onChange={() => setTrait('manual')}
              type="radio"
            />
            <div className="ml-2">
              <p className="text-sm">Manually select an owner</p>
              {trait === 'manual' && (
                <div className="py-2">
                  <Select
                    defaultLabel="Select an owner"
                    name="id"
                    onChange={({ key }) => setId(key)}
                    options={users}
                    value={id}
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

// Public: Display the owner name and provide a way to modify the
//         configuration of the value.
//
//         This manages the data for the OwnerName component. It allows
//         us to separate data fetching from rendering the UI, which
//         makes it easier to use with Storybook and tests.
//
// name        - A String for the name of the owner, passed through to
//               `OwnerName`.
// nameTrait   - A String for the name of the trait being used to populate
//               the owner name, passed through to `OwnerName`.
// subjectId   - A String ID for the account/user the owner belongs to.
// subjectType - A String representing the type we are showing the owner
//               for, eg. account or user.
//
// Return React.Node
const WithData = ({ subjectId, subjectType, ...props }) => {
  const fetchData = () => api.get(`/app/sherlock_users`);

  const { data: { users: accountUsers = [] } = {} } = useQuery(
    'sherlockUsers',
    fetchData
  );

  const users = accountUsers.map(({ display_name: name, id: key }) => ({
    key,
    name
  }));

  const updateOwner = owner =>
    api.put(`/app/${subjectType}s/${subjectId}/owner`, owner);

  const [mutate] = useMutation(updateOwner);

  return <OwnerName onSubmit={mutate} users={users} {...props} />;
};

export default WithData;
