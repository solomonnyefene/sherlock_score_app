import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { observer } from 'mobx-react';

import { injectStores } from 'lib/stores';
import styles from './identity.module.scss';
import Avatar from 'components/avatar';
import ExternalProfileLink from 'components/external_profile_link';

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class Identity extends Component {
  static defaultProps = {
    onClick: () => {},
  };

  renderExternalLink = () => {
    const { value } = this.props;

    return value && value.connected_urls && (
      <ExternalProfileLink
        connectedUrls={value.connected_urls}
        containerClassName={styles.externalLink}
      />
    );
  };

  render () {
    const { value, scoresStore, onClick } = this.props;
    let id, trackingId, name, displayName, displayNameWithGroup;
    let email = value

    if (typeof value === 'object') {
      id = value.id
      email = value.email
      name = value.name
      trackingId = value.tracking_id
      displayName = value.display_name_with_group;
      displayNameWithGroup = value.display_name_with_group;
    }

    return (
      <div className={styles.wrapper}>
        <Link
          to={`/scores/${scoresStore.currentScoreId}/users/${id}`}
          onClick={onClick}
          className={styles.link}
        >
          <Avatar className={styles.avatar} email={email} />
          <div className={styles.email}>{displayNameWithGroup || displayName || name || email || trackingId || <i>No email trait</i>}</div>
        </Link>
        {this.renderExternalLink()}
      </div>
    )
  }
}

export default Identity;
