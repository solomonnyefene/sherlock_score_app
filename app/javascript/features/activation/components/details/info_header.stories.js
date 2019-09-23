import Component from './info_header';
import React from 'react';

import { text } from '@storybook/addon-knobs';

export const InfoHeader = () => {
  const label = text('Label', 'Accounts');
  const info = text('Info', '387');

  return <Component label={label} info={info} />;
};

export default {
  title: 'System|Atoms|InfoHeader'
};
