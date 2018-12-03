import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { isObject } from 'lodash';
import Avatar from 'components/avatar';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';

import styles from './identity.scss';

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class Identity extends Component {
  render () {
    const { cellData, scoresStore } = this.props;
    let id
    let email = cellData
    let trackingId

    if (typeof cellData === 'object') {
      id = cellData.id
      email = cellData.email
      trackingId = cellData.tracking_id
    }

    return (
      <Link to={`/scores/${scoresStore.currentScoreId}/users/${id}`}>
        <Avatar className={styles.avatar} email={email} />
        <div className={styles.email}>{email || trackingId || <i>No email trait</i>}</div>
      </Link>
    )
  }
}

export default Identity;
