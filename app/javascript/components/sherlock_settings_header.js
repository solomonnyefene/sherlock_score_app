import PageHeader from './page_header';
import PageTitle from './page_title';
import React from 'react';

export const SherlockSettingsHeader = () => {
  const links = [
    {
      label: 'Accounts Trait',
      to: `/sherlock-settings/accounts`,
    },
    {
      label: 'Data Types',
      to: `/sherlock-settings/data-types`,
    },
    {
      label: 'Owners Trait',
      to: `/sherlock-settings/owners`,
    },
  ];

  return (
    <PageHeader
      links={links}
      showNavigation
      title={<PageTitle value="Sherlock settings" />}
    />
  );
};
