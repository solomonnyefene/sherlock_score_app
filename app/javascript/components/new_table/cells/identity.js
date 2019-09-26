import React, { Component } from 'react';
import { withRouter } from 'react-router-dom';
import { observer } from 'mobx-react';

import { injectStores } from 'lib/stores';
import styles from './identity.module.scss';
import Avatar from 'components/avatar';
import ExternalProfileLink from 'components/external_profile_link';

const stores = {
  scoresStore: 'scoresStore'
};

@injectStores(stores)
@observer
@withRouter
class Identity extends Component {
  static defaultProps = {
    onClick: () => {}
  };

  handleClick = () => {
    const { value, history, scoresStore, onClick } = this.props;

    const id = value && value.id;

    history.push(`/scores/${scoresStore.currentScoreId}/users/${id}`);
    onClick();
  };

  renderExternalLink = () => {
    const { value } = this.props;

    return (
      value &&
      value.connected_urls && (
        <ExternalProfileLink
          connectedUrls={value.connected_urls}
          containerClassName={styles.externalLink}
        />
      )
    );
  };

  render() {
    const { value } = this.props;

    let trackingId, name, displayName, displayNameWithGroup;
    let email = value;

    if (typeof value === 'object') {
      email = value.email;
      name = value.name;
      trackingId = value.tracking_id;
      displayName = value.display_name_with_group;
      displayNameWithGroup = value.display_name_with_group;
    }

    return (
      <div onClick={this.handleClick} className={styles.wrapper}>
        <Avatar className={styles.avatar} email={email} />
        <div className={styles.email}>
          {displayNameWithGroup ||
            displayName ||
            name ||
            email ||
            trackingId || <i>No email trait</i>}
        </div>
        {this.renderExternalLink()}
      </div>
    );
  }
}

export default Identity;
