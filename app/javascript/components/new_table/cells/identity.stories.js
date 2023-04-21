import React from 'react';
import { Identity as Component } from './identity';
import { text } from '@storybook/addon-knobs';
import { MemoryRouter } from 'react-router-dom';

export const IdentityCell = props => {
  const defaults = {
    connectedUrls: ['https://intercom.com/profile'],
    displayName: text('Display Name', ''),
    displayNameWithGroup: text('Display Name with Group', ''),
    email: text('Email', 'derek@sherlockscore.com'),
    id: '1',
    name: text('Name', ''),
    tracking_id: text('Tracking ID', 'derek@sherlockscore.com')
  };

  return (
    <MemoryRouter>
      <Component
        onClick={() => {}}
        scoresStore={{ currentScoreId: 11 }}
        value={defaults}
      />
    </MemoryRouter>
  );
};

export default {
  title: 'System|Molecules|IdentityCell'
};
