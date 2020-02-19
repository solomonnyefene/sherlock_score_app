import Component from './plan_upgrade_modal';
import React from 'react';
import { boolean, text } from '@storybook/addon-knobs';

export const PlanUpgradeModal = props => {
  return (
    <Component
      description={text('Description', 'Description of the plans')}
      open={boolean('Open', true)}
      title={text('Title', 'Your plan is limited')}
    />
  );
};

export default {
  title: 'System|Organisms|PlanUpgradeModal'
};
