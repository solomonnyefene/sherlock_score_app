import Button from './button_with_icon';
import React from 'react';
import Select from 'react-select';
import api from '../api';
import { SherlockSettingsHeader } from './sherlock_settings_header';
import { useQuery } from 'react-query';

// Public: Display a way to choose the trait to be used as account owner.
//
// onChangeOwner - A function to call when clicking on update button. It requires
//                 an object representing the new traits as its argument. ie.
//
//                 :email - String for the name of the email trait
//                 :name  - String for the name of the name trait
//
// traits        - An array of object representing the traits using the format
//                 expected by the `select` component. ie.
//
//                 :key   - String ID for the owner.
//                 :label - String representing the owner, either name or email.
//
// Returns React.Node
export const SherlockSettingsOwner = ({ onChangeOwner = () => {}, traits }) => {
  const [email, setEmail] = React.useState();
  const [name, setName] = React.useState();

  const emailChange = ({ key }) => setEmail(key);
  const nameChange = ({ key }) => setName(key);
  const update = () => onChangeOwner({ email, name });

  return (
    <>
      <SherlockSettingsHeader />
      <div className="bg-white border border-gray-400 flex flex-col items-center justify-center m-8 p-8 pb-12 shadow-md">
        <h1 className="font-bold my-4 text-xl text-gray-900">
          Select traits for owner name and email
        </h1>
        <p>
          Setting up owner traits allows you to segment accounts and users by
          their owner.
        </p>
        <div className="grid grid-cols-2 col-gap-4 my-4">
          <div className="w-64">
            <label className="block text-center font-semibold">
              Owner Name Trait
            </label>
            <Select
              className="w-full my-4"
              onChange={nameChange}
              options={traits}
            />
          </div>
          <div className="w-64">
            <label className="block text-center font-semibold">
              Owner Email Trait
            </label>
            <Select
              className="w-full my-4"
              onChange={emailChange}
              options={traits}
            />
          </div>
        </div>
        <Button varienty="primary" onClick={update}>
          Save changes
        </Button>
      </div>
    </>
  );
};

const WithData = () => {
  const fetchTraits = () => api.get('/app/traits');
  const { data = [], loading } = useQuery('traits', fetchTraits);

  if (loading) return null;

  const traits = data.map(({ id, name }) => ({
    key: name,
    label: name
  }));

  return <SherlockSettingsOwner traits={traits} />;
};

export default WithData;
