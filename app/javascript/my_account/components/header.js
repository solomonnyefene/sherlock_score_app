import React from 'react';

import { UserContext } from './../../lib/context';
import PageHeader from './../../components/page_header';
import PageTitle from './../../components/page_title';

const LINKS = [
  {
    label: 'Account',
    to: '/my-account'
  },
  {
    label: 'Profile',
    to: '/my-account/profile'
  },
  {
    label: 'Team',
    to: '/my-account/team'
  }
];

const OWNER_LINKS = [
  {
    label: 'Billing',
    to: '/my-account/billing'
  },
  {
    label: 'Plans',
    to: '/my-account/plans'
  }
];

export default () => {
  const getLinks = user => [
    ...LINKS,
    ...(user.role === 'owner' ? OWNER_LINKS : [])
  ];

  return (
    <UserContext.Consumer>
      {user => {
        return (
          <PageHeader
            showNavigation
            links={getLinks(user)}
            title={<PageTitle value="My Account" />}
          />
        );
      }}
    </UserContext.Consumer>
  );
};
