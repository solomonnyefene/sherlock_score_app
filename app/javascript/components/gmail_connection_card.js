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
  id,
}) => {
  const { id: currentUserId } = React.useContext(UserContext);

  return (
    <div className="mb-4">
      <div className="border border-gray-500 border-solid items-center shadow flex justify-between p-4 mb-4">
        <Body className="mb-0 pr-2" strong>
          {email}
        </Body>
        <Action />
      </div>
      {currentUserId === id && (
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
