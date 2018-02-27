import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import styles from './index.scss';
import Tabs from 'users/components/tabs';

import AccountTab from './views/account_tab';
import ProfileTab from './views/profile_tab';
import TeamTab from './views/team_tab';
import BillingTab from './views/billing_tab';
import PlansTab from './views/plans_tab';

import Heading from 'components/layout/heading';

class MyAccount extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired
  };

  static contextTypes = {
    account: PropTypes.object.isRequired
  };

  render () {
    const { product } = this.props;
    const { account } = this.context;
    const containerClasses = classNames(styles.cell, styles.container);
    const tabs = [
      {
        key: 'account',
        name: 'Account',
        render: () => <AccountTab product={product} />
      },
      {
        key: 'profile',
        name: 'Profile',
        render: () => <ProfileTab />
      },
      {
        key: 'team',
        name: 'Team',
        render: () => <TeamTab account={account} />
      },
      {
        key: 'billing',
        name: 'Billing',
        render: () => <BillingTab />
      },
      {
        key: 'plans',
        name: 'Plans',
        render: () => <PlansTab />
      }
    ];

    return(
      <div>
        <Heading size="large">My account</Heading>
        <Tabs tabs={tabs} />
      </div>
    )
  }
}

export default MyAccount;
