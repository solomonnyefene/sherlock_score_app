import React from 'react';
import { EmailInsights as Component } from './email_insights';
import { MemoryRouter } from 'react-router-dom';
import { boolean, text } from '@storybook/addon-knobs';

const contactsData = [
  {
    email: 'example@email.com',
    sender: 'derek@sherlock.com',
    sent: 'March 10',
    opened: 'March 10',
    clicked: '--',
    replied: null,
  },
  {
    email: 'example@email.com',
    sender: 'derek@sherlock.com',
    sent: 'March 10',
    opened: 'March 10',
    clicked: '--',
    replied: null,
  },
  {
    email: 'example@email.com',
    sender: 'derek@sherlock.com',
    sent: 'March 10',
    opened: 'March 10',
    clicked: '--',
    replied: null,
  },
];

export const DestinationCard = () => (
  <MemoryRouter>
    <Component
      id={1}
      emailName={text('Email name', 'Example Email')}
      isLive={boolean('Is live', true)}
      contacts={contactsData}
    />
  </MemoryRouter>
);

export default {
  title: 'System|Molecules|EmailInsights',
};
