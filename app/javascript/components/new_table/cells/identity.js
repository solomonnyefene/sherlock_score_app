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
  static defaultProps = {
    onClick: () => {},
  };

  render () {
    const { value, scoresStore, onClick } = this.props;
    let id, trackingId, name
    let email = value

    if (typeof value === 'object') {
      id = value.id
      email = value.email
      name = value.name
      trackingId = value.tracking_id
    }

    return (
      <div className={styles.wrapper}>
        <Link
          to={`/scores/${scoresStore.currentScoreId}/users/${id}`}
          onClick={onClick}
          className={styles.link}
        >
          <Avatar className={styles.avatar} email={email} />
          <div className={styles.email}>{name || email || trackingId || <i>No email trait</i>}</div>
        </Link>
      </div>
    )
  }
}

export default Identity;
