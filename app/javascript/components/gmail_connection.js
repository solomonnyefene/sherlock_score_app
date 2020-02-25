import Body from './body';
import React from 'react';
import Title from './title';
import { GmailConnectionCard } from './gmail_connection_card';

export const GmailConnection = ({ users }) => (
  <>
    <Title>Connect your Gmail account</Title>
    <Body>And send automated emails from your inbox</Body>
    <div css={{ marginTop: 20, '& > *': { marginBottom: 20 } }}>
      {users.map((user, index) => (
        <GmailConnectionCard key={index} {...user} />
      ))}
    </div>
  </>
);
