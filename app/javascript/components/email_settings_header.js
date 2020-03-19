import PageHeader from './page_header';
import PageTitle from './page_title';
import React from 'react';

export const EmailSettingsHeader = () => {
  const links = [
    {
      label: 'Owner Assignment',
      to: `/emails/settings/assignment`
    },
    {
      label: 'Email Signatures',
      to: `/emails/settings/signatures`
    },
    {
      label: 'Dynamic Email Modules',
      to: `/emails/settings/modules`
    }
  ];

  return (
    <PageHeader
      links={links}
      showNavigation
      title={<PageTitle value="Email settings" />}
    />
  );
};
