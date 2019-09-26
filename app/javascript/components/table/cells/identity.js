import React, { Component } from 'react';
import Avatar from 'components/avatar';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { Link } from 'react-router-dom';
import styles from './identity.module.scss';

const stores = {
  scoresStore: 'scoresStore'
};

@injectStores(stores)
@observer
class Identity extends Component {
  render() {
    const { cellData, rowData, scoresStore, display_name } = this.props;
    const user = typeof cellData === 'object' ? cellData : rowData;

    const id = user.id;
    const email = typeof cellData === 'string' ? cellData : user.email;
    const name = user.name;
    const trackingId = user.tracking_id;
    const displayName = display_name || user.display_name;
    const displayNameWithGroup = user.display_name_with_group;

    return (
      <Link
        className={styles.link}
        to={`/scores/${scoresStore.currentScoreId}/users/${id}`}
      >
        <Avatar className={styles.avatar} email={email} />
        <div className={styles.email}>
          {displayNameWithGroup ||
            displayName ||
            name ||
            email ||
            trackingId || <i>No email trait</i>}
        </div>
      </Link>
    );
  }
}

export default Identity;
