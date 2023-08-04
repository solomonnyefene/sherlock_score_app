import { track } from 'util/track';
import React, { Component } from 'react';
import { injectStores } from 'lib/stores';
import { withRouter } from 'react-router-dom';
import Home from 'features/home/components/home';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { ActionCableProvider } from 'react-actioncable-provider';

const stores = {
  scoresStore: 'scoresStore',
};

const API_WS_ROOT = 'ws://localhost:3000/cable'

@withRouter
@injectStores(stores)
@observer
class HomeContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  componentDidMount() {
    track('Homescreen viewed');
  }

  render() {
    const { scoresStore, product, match } = this.props;
    const score =
      scoresStore.scores.items.find(
        ({ id }) => id === Number(match.params.id)
      ) || {};

    return (
      <ActionCableProvider url={API_WS_ROOT}>
        <Home   
          name={score.name}
          product={product}
          scoreId={score.id}
        />                  
      </ActionCableProvider>
    );
  }
}

export default HomeContainer;
