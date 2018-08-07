import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import Avatar from 'components/avatar';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';

import styles from './identity.scss';

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class Company extends Component {
  render () {
    const { cellData, rowData, scoresStore } = this.props;
    let id, trackingId
    let name = cellData

    if (typeof cellData === 'object') {
      id = cellData.id
      name = cellData.name
      trackingId = cellData.trackingId
    }

    return (
      <Link to={`/scores/${scoresStore.currentScoreId}/accounts/${id}`}>
        <Avatar className={styles.avatar} email={name ? `@${name.toLowerCase().replace(/ /g,'')}.com` : null} />
        <div className={styles.email}>{name || trackingId}</div>
      </Link>
    )
  }
}

export default Company;
