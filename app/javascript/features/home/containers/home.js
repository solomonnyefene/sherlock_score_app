import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { withRouter } from 'react-router-dom';

import { track } from 'util/track';
import Home from 'features/home/components/home';

const stores = {
  scoresStore: 'scoresStore',
};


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
      <Home
        name={score.name}
        product={product}
        scoreId={score.id}
      />
    );
  }
}

export default HomeContainer;
