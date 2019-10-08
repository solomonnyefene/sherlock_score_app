import React from 'react';
import { array } from '@storybook/addon-knobs';
import { Steps as Component } from './stories_steps';

export const Steps = () => (
  <Component
    steps={array('Steps', ['step 1', 'step 2', 'step 3'])}
  />
);

export default {
  title: 'System|Atoms|Steps'
};
