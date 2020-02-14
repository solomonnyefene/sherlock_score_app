import PlanUpgradeList from '../../app/javascript/components/plan_upgrade_list';
import React from 'react';
import renderer from 'react-test-renderer';

jest.mock('../../app/javascript/components/body', () => 'Body');
jest.mock('../../app/javascript/components/button_with_icon', () => 'Button');
jest.mock(
  '../../app/javascript/components/core/button_group',
  () => 'ButtonGroup'
);
jest.mock('../../app/javascript/components/subheading', () => 'Subheading');
jest.mock('../../app/javascript/components/title', () => 'Title');

const defaultProps = {
  description: 'Upgrade to get this feature',
  plans: {},
  title: 'You have reached your limit'
};

describe('PlanUpgradeList', () => {
  describe('with no plans', () => {
    it('renders the empty state correctly', () => {
      const component = renderer
        .create(<PlanUpgradeList {...defaultProps} />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe('with plans', () => {
    it('renders the plans correctly', () => {
      let plans = {
        monthly: [
          {
            cost: '$199',
            currentPlan: true,
            description: 'This plan',
            features: ['500 MAUs'],
            id: 1,
            name: 'Basic'
          },
          {
            cost: '$499',
            currentPlan: false,
            description: 'This plan',
            features: ['10,000 MAUs'],
            id: 2,
            name: 'Pro'
          },
          {
            cost: 'Contact Us',
            currentPlan: false,
            description: 'This plan',
            features: ['1m MAUs'],
            id: 3,
            name: 'Enterprise'
          }
        ]
      };

      const component = renderer
        .create(<PlanUpgradeList {...{ ...defaultProps, plans }} />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });
});
