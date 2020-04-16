import React from 'react';
import { Link } from 'react-router-dom';
import { observer, inject } from 'mobx-react';

import Avatar from '../../avatar';
import ExternalProfileLink from '../../external_profile_link';
import styles from './identity.module.scss';

export const Identity = ({
  onClick = () => {},
  scoresStore,
  value: {
    connected_urls: connectedUrls,
    displayName,
    display_name_with_group: displayNameWithGroup,
    email,
    id,
    name,
    tracking_id: trackingId,
  } = {},
  showGroup = true,
}) => (
  <div
    className="flex items-center justify-center"
    css={{
      '&:hover .externalLink': {
        display: 'flex',
      },
    }}
  >
    <Link
      className="flex items-center flex-1 truncate"
      to={`/scores/${scoresStore.currentScoreId}/users/${id}`}
      onClick={onClick}
    >
      <Avatar email={email} />
      <p className="m-0 text-sm text-gray-600 truncate">
        {(showGroup && displayNameWithGroup) ||
          displayName ||
          name ||
          email ||
          trackingId || <em>No email trait</em>}
      </p>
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
