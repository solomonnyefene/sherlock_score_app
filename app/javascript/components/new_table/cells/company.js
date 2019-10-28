import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import Avatar from 'components/avatar';
import { observer } from 'mobx-react';
import { injectStores } from 'lib/stores';

import styles from './identity.module.scss';

const stores = {
  scoresStore: 'scoresStore'
};

@injectStores(stores)
@observer
class Company extends Component {
  static defaultProps = {
    onClick: () => {}
  };

  render() {
    const { value, scoresStore, onClick } = this.props;
    let id;
    let name = value;

    if (typeof value === 'object') {
      id = value.id;
      name = value.name;
    }

    return (
      <div className={styles.wrapper}>
        <Link
          to={`/scores/${scoresStore.currentScoreId}/accounts/${id}`}
          onClick={onClick}
          style={{ width: '100%' }}
        >
          <Avatar
            className={styles.avatar}
            email={name ? `@${name.toLowerCase().replace(/ /g, '')}.com` : null}
          />
          <div className={styles.email}>{name || ''}</div>
        </Link>
      </div>
    );
  }
}

export default Company;
