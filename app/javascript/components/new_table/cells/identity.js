import React from 'react';
import { Link } from 'react-router-dom';
import { observer, inject } from 'mobx-react';

import Avatar from '../../avatar';
import Body from '../../body';
import ExternalProfileLink from '../../external_profile_link';
import styles from './identity.module.scss';
import theme from '../../../theme';

export const Identity = ({
  onClick = () => {},
  scoresStore,
  value: {
    connected_urls: connectedUrls,
    displayName,
    displayNameWithGroup,
    email,
    id,
    name,
    tracking_id: trackingId
  } = {}
}) => (
  <div
    css={{
      alignItems: 'center',
      display: 'flex',
      height: 45,
      overflow: 'hidden',

      '&:hover .externalLink': {
        display: 'flex'
      }
    }}
  >
    <Link
      css={{
        alignItems: 'center',
        display: 'flex',
        flex: 1
      }}
      to={`/scores/${scoresStore.currentScoreId}/users/${id}`}
      onClick={onClick}
    >
      <Avatar email={email} />
      <Body
        css={{
          color: theme.colors.mutedText,
          fontSize: '.9rem',
          margin: 0
        }}
      >
        {displayNameWithGroup || displayName || name || email || trackingId || (
          <em>No email trait</em>
        )}
      </Body>
    </Link>
    {connectedUrls && (
      <ExternalProfileLink
        connectedUrls={connectedUrls}
        containerClassName={styles.externalLink}
      />
    )}
  </div>
);

export default inject('scoresStore')(observer(Identity));
