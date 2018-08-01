import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import Lookback from 'features/score/components/lookback';

const stores = {
  scoresStore: 'scoresStore',
};

const LOOKBACKS = [
  { key: 86400000, value: 86400000, name: '1' },
  { key: 604800000, value: 604800000, name: '7' },
  { key: 2592000000, value: 2592000000, name: '30' },
];

@injectStores(stores)
@observer
class LookbackContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  _handleChange (lookback) {
    const { scoresStore } = this.props;
    const score = scoresStore.currentScore;

    score.setLookback(lookback);
  }

  render () {
    const { scoresStore } = this.props;

    return (
      <Lookback
        options={LOOKBACKS}
        value={scoresStore.currentScore.config.lookback}
        onChange={newLookback => this._handleChange(newLookback)}
      />
    );
  }
}

export default LookbackContainer;
