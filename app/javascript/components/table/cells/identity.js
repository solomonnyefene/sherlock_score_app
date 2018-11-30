import React, { Component } from 'react';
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
    const { cellData, rowData, scoresStore } = this.props;
    let id
    let email = cellData

    if (typeof cellData === 'object') {
      id = cellData.id
      email = cellData.email
    }

    return (
      <a href={`/scores/${scoresStore.currentScoreId}/users/${id}`}>
        <Avatar className={styles.avatar} email={email} />
        <div className={styles.email}>{email || <i>No email trait</i>}</div>
      </a>
    )
  }
}

export default Identity;
