import React from 'react';
import { DestinationCard as Component } from './destination_card';
import { MemoryRouter } from 'react-router-dom';
import { text } from '@storybook/addon-knobs';

export const DestinationCard = () => (
  <MemoryRouter>
    <Component
      authorization={{ id: '1', connections: [] }}
      provider={{
        description: text('Description', 'This is an awesome integration'),
        icon: '',
        name: text('Name', 'slack'),
        readableName: text('Readable Name', 'Slack')
      }}
      scoreId={1}
    />
  </MemoryRouter>
);

export default {
  title: 'System|Molecules|DestinationCard'
};
