import Body from './body';
import Button from './button_with_icon';
import DeleteButton from 'components/delete_button';
import React from 'react';
import currentProductStore from 'features/current_product/store';
import theme from '../theme';
import { UserContext } from '../lib/context';

export const GmailConnectionCard = ({
  connection_authorization_id: connectionAuthorizationId,
  email,
  email_scope: emailScope = false,
  id,
}) => {
  const { id: currentUserId } = React.useContext(UserContext);
  if (!emailScope && currentUserId !== id) return null;

  return (
    <div className="mb-4">
      <div className="border border-gray-500 border-solid items-center shadow flex justify-between p-4 mb-4">
        <Body className="mb-0 pr-2" strong>
          {email}
        </Body>
        {currentUserId === id && emailScope ? <Action /> : <Connect />}
      </div>
      {currentUserId === id && emailScope && (
        <DeleteButton
          text="Disconnect"
          url={`/products/${currentProductStore.id}/connection_authorizations/${connectionAuthorizationId}`}
        />
      )}
    </div>
  );
};

const Action = () => {
  const options = {
    css: { color: theme.colors.darkText },
    icon: 'check-circle',
    iconColor: 'green',
    onClick: () => {},
    text: 'Connected',
    variant: 'outline',
  };
  return <Button {...options} />;
};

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
