import React from 'react';
import map from 'lodash/map';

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
  }));

  return Boolean(actions.length) ? (
    <div className={containerClassName}>
      <MenuDropdown
        options={actions}
        buttonComponent={(
          <i className="fa fa-external-link" />
        )}
      />
    </div>
  ) : null;
};
