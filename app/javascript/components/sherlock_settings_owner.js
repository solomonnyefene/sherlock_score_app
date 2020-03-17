import Button from './button_with_icon';
import React from 'react';
import Select from 'react-select';
import traitsStore from '../features/traits/stores/traits';
import { SherlockSettingsHeader } from './sherlock_settings_header';

// Public: Display a way to choose the trait to be used as account owner.
//
// onChangeOwner - A function to call when clicking on update button. It requires
//                 a string representing the selected trait as its argument.
// traits        - An array of object representing the traits using the format
//                 expected by the `select` component. ie.
//
//                 :key   - String ID for the owner.
//                 :label - String representing the owner, either name or email.
//
// Returns React.Node
export const SherlockSettingsOwner = ({ traits, onChangeOwner }) => {
  const [trait, setTrait] = React.useState();
  const handleUpdate = () => onChangeOwner(trait);
  const handleTraitChange = ({ key }) => setTrait(key);

  return (
    <>
      <SherlockSettingsHeader />
      <div className="bg-white border border-gray-400 flex flex-col items-center justify-center m-8 p-8 pb-12 shadow-md">
        <h1 className="font-bold my-4 text-xl text-gray-900">
          Which trait are account owners stored in?
        </h1>
        <p>
          Setting up an account owner trait allows you to segment accounts by
          their owner
        </p>
        <Select
          className="w-64 my-5"
          onChange={handleTraitChange}
          options={traits}
        />
        <Button varienty="primary" onClick={handleUpdate}>
          Save changes
        </Button>
      </div>
    </>
  );
};

const WithData = () => {
  const [traitsLoaded, setTraitsLoaded] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      await traitsStore.traits.loadTraits();
      setTraitsLoaded(true);
    })();
  }, []);

  const mappedTraits = traitsStore.traits.items.map(({ name }) => ({
    key: name,
    label: name
  }));

  if (!traitsLoaded) {
    return null;
  }

  return <SherlockSettingsOwner traits={mappedTraits} />;
};

export default WithData;
