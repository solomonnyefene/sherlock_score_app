import React from 'react';
import { array } from '@storybook/addon-knobs';
import { BulletList as Component } from './bullet_list';

export const BulletList = () => (
  <Component steps={array('Events', ['pageview', 'login'])} />
);

export default {
  title: 'System|Atoms|BulletList'
};
