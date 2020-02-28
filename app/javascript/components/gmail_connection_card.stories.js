import { GmailConnectionCard as Component } from './gmail_connection_card';
import React from 'react';
import { text } from '@storybook/addon-knobs';

export const GmailConnectionCard = () => {
  const data = {
    connection_authorization_id: 1,
    email: text('Email', 'derek@sherlockscore.com'),
    id: 1
  };

  return <Component {...data} />;
};

export default {
  title: 'System|Molecules|GmailConnectionCard'
};
