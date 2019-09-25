import React, { Component } from 'react';
import Dash from './dash';
import { Link } from 'react-router-dom';
import { observer } from 'mobx-react';
import { injectStores } from 'lib/stores';

const stores = {
  scoresStore: 'scoresStore'
};

@injectStores(stores)
@observer
class AccountLink extends Component {
  render() {
    const { id, name, scoresStore } = this.props;

    if (!id) {
      return <Dash />;
    }

    return (
      <LinkContainer>
        <Link to={`/scores/${scoresStore.currentScoreId}/accounts/${id}`}>
          {name || id}
        </Link>
      </LinkContainer>
    );
  }
}

const LinkContainer = props => (
  <div
    css={{
      textOverflow: 'ellipsis',
      overflow: 'hidden',
      whiteSpace: 'nowrap',
      width: '85%'
    }}
    {...props}
  />
);

export default AccountLink;
