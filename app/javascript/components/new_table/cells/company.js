import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { observer } from 'mobx-react';

import Avatar from '../../avatar';
import Body from '../../body';
import styles from './identity.module.scss';
import theme from '../../../theme';
import { injectStores } from 'lib/stores';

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
    const { value: { id, name } = {}, scoresStore, onClick } = this.props;

    return (
      <div className={styles.wrapper}>
        <Link
          css={{
            alignItems: 'center',
            display: 'flex',
            flex: 1,
            width: '100%'
          }}
          onClick={onClick}
          to={`/scores/${scoresStore.currentScoreId}/accounts/${id}`}
        >
          <Avatar
            email={name ? `@${name.toLowerCase().replace(/ /g, '')}.com` : null}
          />

          <Body
            css={{
              color: theme.colors.mutedText,
              fontSize: '.9rem',
              margin: 0
            }}
          >
            {name || ''}
          </Body>
        </Link>
      </div>
    );
  }
}

export default Company;
