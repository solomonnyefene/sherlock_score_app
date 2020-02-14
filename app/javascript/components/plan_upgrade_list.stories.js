import Component from './plan_upgrade_list';
import React from 'react';
import { text } from '@storybook/addon-knobs';

const MOCK_PLANS = {
  annual: [
    {
      cost: '$159.20',
      currentPlan: true,
      description:
        'Ideal for startups just getting started with product engagement scoring',
      features: [
        '500 monthly active users',
        '3 seats',
        '5 Custom segments',
        '5 Workflows'
      ],
      id: 1,
      name: 'Basic'
    },
    {
      cost: '$399.20',
      currentPlan: false,
      description:
        'For growing companies looking to use product engagement to find PQLs and reduce churn',
      features: [
        '5000 monthly active users',
        '7 seats',
        '5 Custom segments',
        '10 Workflows',
        'Premium Actions',
        'Dedicated Support Maneger',
        'Email automation'
      ],
      id: 2,
      name: 'Pro'
    },
    {
      cost: 'Contact us',
      currentPlan: false,
      description: 'Take your product engagement scoring to the next level',
      features: [
        'Custom Monthly active users',
        'Custom seats',
        'Unlimited scoring profiles',
        'Unlimited segments',
        'Unlimited Actions',
        'Premium Actions',
        'Dedicated Support Manager',
        'Email automation',
        'ACL / user roles',
        'Single sign on'
      ],
      id: 3,
      name: 'Enterprise'
    }
  ],
  monthly: [
    {
      cost: '$199',
      currentPlan: true,
      description:
        'Ideal for startups just getting started with product engagement scoring',
      features: [
        '500 monthly active users',
        '3 seats',
        '5 Custom segments',
        '5 Workflows'
      ],
      id: 1,
      name: 'Basic'
    },
    {
      cost: '$499',
      currentPlan: false,
      description:
        'For growing companies looking to use product engagement to find PQLs and reduce churn',
      features: [
        '5000 monthly active users',
        '7 seats',
        '5 Custom segments',
        '10 Workflows',
        'Premium Actions',
        'Dedicated Support Maneger',
        'Email automation'
      ],
      id: 2,
      name: 'Pro'
    },
    {
      cost: 'Contact us',
      currentPlan: false,
      description: 'Take your product engagement scoring to the next level',
      features: [
        'Custom Monthly active users',
        'Custom seats',
        'Unlimited scoring profiles',
        'Unlimited segments',
        'Unlimited Actions',
        'Premium Actions',
        'Dedicated Support Manager',
        'Email automation',
        'ACL / user roles',
        'Single sign on'
      ],
      id: 3,
      name: 'Enterprise'
    }
  ]
};

export const PlanUpgradeList = props => {
  return (
    <Component
      description={text('Description', 'Description of the plans')}
      plans={MOCK_PLANS}
      title={text('Title', 'Plans')}
    />
  );
};

export default {
  title: 'System|Organisms|PlanUpgradeList'
};
