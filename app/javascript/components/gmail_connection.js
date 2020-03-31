import Body from './body';
import Button from 'components/button_with_icon';
import React from 'react';
import Title from './title';
import api from '../api';
import { GmailConnectionCard } from './gmail_connection_card';
import { UserContext } from '../lib/context';
import { useQuery } from 'react-query';

export const GmailConnection = ({ connected, users = [] }) => (
  <>
    <Title>Connect your Gmail account</Title>
    <Body>And send automated emails from your inbox</Body>
    <div className="mt-4">
      {users.map((user, index) => (
        <GmailConnectionCard key={index} {...user} />
      ))}
    </div>
    {!connected && <Connect />}
  </>
);

const Connect = () => {
  const token = document
    .querySelector('[name=csrf-token]')
    .getAttribute('content');
  const url = '/destinations/auth/auth0?connection=google-oauth2';

  return (
    <>
      <form action={url} method="post">
        <input name="authenticity_token" type="hidden" value={token} />
        <Button className="mt-4" variant="primary">
          Sign into Gmail
        </Button>
      </form>
    </>
  );
};

const getUsers = () =>
  api.get('/app/connection_authorizations/google-oauth2/connected_users');

const WithData = () => {
  const { data = { connected_users: [] } } = useQuery(
    'connection_authorization/users',
    getUsers
  );
  const { id: currentUserId } = React.useContext(UserContext);
  const matched = data.connected_users.filter(
    (user) => user.id === currentUserId
  );
  return (
    <GmailConnection
      connected={matched.length > 0}
      users={data.connected_users}
    />
  );
};

export default WithData;
