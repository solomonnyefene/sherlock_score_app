import React from 'react';
import map from 'lodash/map';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faExternalLink } from '@fortawesome/pro-solid-svg-icons';

import { track } from 'util/track';
import { titleize } from 'util/format';
import MenuDropdown from 'components/menu_dropdown';

/** 
 * Expected pattern for connectedUrls param:
 * 
 * {
 *   provider1: 'url1',
 *   provider2: 'url2',
 * }
 */

export default ({ connectedUrls = {}, containerClassName }) => {
  const actions = map(connectedUrls, (url, key) => ({
    key,
    href: url,
    label: `View in ${titleize(key)}`,
    onClick: () => track(`${titleize(key)} link clicked`),
  }));

  return Boolean(actions.length) ? (
    <div className={containerClassName}>
      <MenuDropdown
        options={actions}
        buttonComponent={(
          <FontAwesomeIcon icon={faExternalLink} />
        )}
      />
    </div>
  ) : null;
};
