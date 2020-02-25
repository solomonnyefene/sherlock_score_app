import { GmailConnectionCard as Component } from './gmail_connection_card';
import React from 'react';
import { boolean, text } from '@storybook/addon-knobs';

export const GmailConnectionCard = () => {
  const data = {
    connected: boolean('Connected', false),
    email: text('Email', 'derek@sherlockscore.com')
  };

  return <Component {...data} />;
};

export default {
  title: 'System|Molecules|GmailConnectionCard'
};
