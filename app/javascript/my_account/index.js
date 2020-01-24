import React from 'react';

import Header from './components/header';
import Account from './views/account_tab';
import Profile from './views/profile_tab';
import Team from './views/team_tab';
import Billing from './views/billing_tab';
import Plans from './views/plans_tab';

const MyAccount = ({ product, subscription }) => {
  return (
    <>
      <Header />
      <Account product={product} subscription={subscription} />
    </>
  );
};

MyAccount.Profile = Profile;
MyAccount.Team = Team;
MyAccount.Billing = Billing;
MyAccount.Plans = Plans;

export default MyAccount;
