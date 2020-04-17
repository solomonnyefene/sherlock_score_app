import Body from './body';
import React from 'react';
import Title from './title';
import api from '../api';
import { GmailConnectionCard } from './gmail_connection_card';
import { UserContext } from '../lib/context';
import { useQuery } from 'react-query';

// Public: Display a list of users who have authorized us to access their
//         Gmail account.
//
// connected - Boolean representing if the current user has authorized
//             access to their Gmail account.
// loading   - Boolean for the loading state of the API request.
// users     - Array of users who have authorized access to their Gmail
//             account.
//
// Return React.Node
export const GmailConnection = ({ connected, loading, users = [] }) => (
  <>
    <Title>Connect your Gmail account</Title>
    <Body>And send automated emails from your inbox</Body>
    <div className="mt-4">
      {loading && <p>Loading...</p>}
      {users.map((user, index) => (
        <GmailConnectionCard key={index} {...user} />
      ))}
      {!loading && !connected && <Connect />}
    </div>
  </>
);

const Connect = () => {
  const token = document
    .querySelector('[name=csrf-token]')
    .getAttribute('content');
  const emailScope = encodeURIComponent(
    'https://www.googleapis.com/auth/gmail.compose'
  );
  const url = `/destinations/auth/auth0?connection=google-oauth2&connection_scope=${emailScope}`;

  return (
    <>
      <form action={url} method="post">
        <input name="authenticity_token" type="hidden" value={token} />
        <button>
          <img
            className="h-12"
            src="/btn_google_signin_dark_normal_web@2x.png"
          />
        </button>
      </form>
    </>
  );
};
const WithData = () => {
  const {
    data: { connected_users: connectedUsers } = { connected_users: [] },
    status,
  } = useQuery('connection_authorization/users', () =>
    api.get('/app/connection_authorizations/google-oauth2/connected_users')
  );
  const { id: currentUserId } = React.useContext(UserContext);
  const connected = connectedUsers.find(
    (user) => user.id === currentUserId && user.email_scope
  );
  const loading = status === 'loading';
  return (
    <GmailConnection
      connected={Boolean(connected)}
      loading={loading}
      users={connectedUsers}
    />
  );
};

export default WithData;
