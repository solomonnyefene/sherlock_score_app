import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import Updating from 'features/segments/components/show/updating';

const POLL_INTERVAL = 3000;

const stores = {
  scoresStore: 'scoresStore',
};

@withRouter
@injectStores(stores)
@observer
class UpdatingContainer extends Component {
  componentDidMount () {
    this._fetchStatus();
  }

  _fetchStatus = () => {
    const { scoresStore, history } = this.props;
    const score = scoresStore.currentScore;

    if (score.isUpdating) {
      setTimeout(() => (
        score.load().then(this._fetchStatus)
      ), POLL_INTERVAL);
    } else {
      history.push(`/scores/${scoresStore.currentScoreId}/dashboard`);
    }
  };

  render () {
    return <Updating />;
  }
}

export default UpdatingContainer;
