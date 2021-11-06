import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import Lookback from 'features/score/components/lookback';

const LOOKBACKS = [
  { key: 86400000, value: 86400000, name: '1' },
  { key: 604800000, value: 604800000, name: '7' },
  { key: 2592000000, value: 2592000000, name: '30' },
];

@observer
class LookbackContainer extends Component {
  static propTypes = {
    score: MobxTypes.observableObject.isRequired,
    tooltip: PropTypes.string,
  };

  static defaultProps = {
    tooltip: '',
  };

  _handleChange(lookback) {
    const { score } = this.props;

    score.setLookback(lookback);
  }

  render() {
    const { score, tooltip } = this.props;

    return (
      <Lookback
        score_id={score.id}
        options={LOOKBACKS}
        value={score.config.lookback}
        tooltip={tooltip}
        onChange={(newLookback) => this._handleChange(newLookback)}
      />
    );
  }
}

export default LookbackContainer;
