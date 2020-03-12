import React from 'react';
import Select from 'react-select';

import Button from 'components/button_with_icon';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';

const OwnersTrait = () => {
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
          onChange={() => {}}
          options={[
            { key: 'hubspot_preview_trait', label: 'hubspot_preview_trait' }
          ]}
        />
        <Button varienty="primary">Save changes</Button>
      </div>
    </>
  );
};

export default OwnersTrait;
