import React, { useState, useEffect } from 'react';
import Select from 'react-select';

import Button from '../../../components/button_with_icon';
import PageHeader from '../../../components/page_header';
import PageTitle from '../../../components/page_title';
import traitsStore from '../../traits/stores/traits';

// Public: Display a way to choose the trait to be used as account owner.
//
// traits         - An array of object representing the traits using the format
//                  expected by the `select` component. ie.
//
//                  :key   - String ID for the owner.
//                  :label - String representing the owner, either name or email.
//
// onChangeOwner  - A function to call when clicking on update button. It requires
//                  an string representing the selected trait as its argument.
// traits         - An array of object representing the traits using the format
//                  expected by the `select` component. ie.
//
//                  :key   - String ID for the owner.
//                  :label - String representing the owner, either name or email.
//
// onChangeOwner  - A function to call when clicking on update button. It requires
//                  a string representing the selected trait as its argument.
export const OwnersTrait = ({ traits, onChangeOwner }) => {
  const [trait, setTrait] = useState();
  const links = [
    {
      label: 'Accounts Trait',
      to: `/sherlock-settings/accounts`
    },
    {
      label: 'Owners Trait',
      to: `/sherlock-settings/owners`
    }
  ];

  const handleUpdate = () => onChangeOwner(trait);

  const handleTraitChange = ({ key }) => setTrait(key);

  return (
    <>
      <PageHeader
        title={<PageTitle value="Sherlock settings" />}
        showNavigation
        links={links}
      />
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
  const [traitsLoaded, setTraitsLoaded] = useState(false);

  useEffect(() => {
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

  return <OwnersTrait traits={mappedTraits} />;
};

export default WithData;
