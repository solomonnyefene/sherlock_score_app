import React from 'react';
import { GmailConnection as Component } from './gmail_connection';

const users = [
  {
    email: 'psutherland@sherlockscore.com',
    connected: true
  },
  {
    email: 'mle@sherlockscore.com',
    connected: true
  },
  {
    email: 'dskaletsky@sherlockscore.com',
    connected: true
  },
  {
    email: 'lhu@sherlockscore.com',
    connected: false
  },
  {
    email: 'mbansil@sherlockscore.com',
    connected: false
  }
];

export const GmailConnection = () => <Component users={users} />;

export default {
  title: 'System|Molecules|GmailConnection'
};
