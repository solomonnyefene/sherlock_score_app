import api from '../api';
import Button from './button_with_icon';
import Icon from './core/icon';
import Message from '../features/score/components/loading_bar';
import React from 'react';
import Select from 'react-select';
import { ProductContext } from '../lib/context';
import { SherlockSettingsHeader } from './sherlock_settings_header';
import { useQuery, useMutation } from 'react-query';

// Public: Display a way to choose the trait to be used as account owner.
//
// onChangeOwner   - A function to call when clicking on update button. It requires
//                   an object representing the new traits as its argument. ie.
//
//                   :owner_email_trait - String for the name of the email trait
//                   :owner_name_trait  - String for the name of the name trait
//
// ownerEmailTrait - A String of the email trait name.
// ownerNameTrait  - A String of the name trait name.
// traits          - An Array of Object representing the traits, using the format
//                   expected by the `select` component. ie.
//
//                   :value   - String ID for the owner.
//                   :label - String representing the owner, either name or email.
//
// Returns React.Node
export const SherlockSettingsOwner = ({
  onChangeOwner = () => {},
  onCloseMessage = () => {},
  ownerEmailTrait,
  ownerNameTrait,
  showMessage,
  traits,
}) => {
  const [email, setEmail] = React.useState({
    value: ownerEmailTrait,
    label: ownerEmailTrait,
  });
  const [name, setName] = React.useState({
    value: ownerNameTrait,
    label: ownerNameTrait,
  });

  const update = () =>
    onChangeOwner({
      owner_email_trait: email.value,
      owner_name_trait: name.value,
    });

  return (
    <>
      <Message
        backgroundColor="#13CB88"
        display={showMessage ? 'flex' : 'none'}
      >
        <div className="flex items-center justify-between w-full">
          <strong>Brilliant! Your settings have been saved.</strong>
          <div onClick={onCloseMessage}>
            <Icon className="cursor-pointer text-xl" icon={Icon.CLOSE} />
          </div>
        </div>
      </Message>
      <SherlockSettingsHeader />
      <div className="bg-white border border-solid border-gray-400 flex flex-col items-center justify-center m-8 p-8 pb-12 shadow-md">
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
              onChange={(e) => {
                console.log('r', e);
                setName(e);
              }}
              options={traits}
              value={name}
            />
          </div>
          <div className="w-64">
            <label className="block text-center font-semibold">
              Owner Email Trait
            </label>
            <Select
              className="w-full my-4"
              onChange={setEmail}
              options={traits}
              value={email}
            />
          </div>
        </div>
        <Button variant="primary" onClick={update}>
          Save changes
        </Button>
      </div>
    </>
  );
};

const WithData = () => {
  const [showMessage, setShowMessage] = React.useState(false);
  const { ownerEmailTrait, ownerNameTrait } = React.useContext(ProductContext);
  const fetchTraits = () => api.get('/app/traits');
  const { data = [], loading } = useQuery('traits', fetchTraits, {
    refetchOnMount: false,
  });

  const updateProduct = (params) => api.put('/app/product', params);
  const [mutate] = useMutation(updateProduct, {
    onSuccess: () => {
      setShowMessage(true);
    },
  });

  if (loading) return null;

  const traits = data.map(({ id, name }) => ({
    value: name,
    label: name,
  }));

  return (
    <SherlockSettingsOwner
      onChangeOwner={mutate}
      onCloseMessage={() => setShowMessage(false)}
      ownerEmailTrait={ownerEmailTrait}
      ownerNameTrait={ownerNameTrait}
      showMessage={showMessage}
      traits={traits}
    />
  );
};

export default WithData;
