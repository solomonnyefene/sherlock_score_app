import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import Distribution from 'features/dashboard/components/chart_with_tabs/distribution';

const stores = {
  scoresStore: 'scoresStore'
};

@withRouter
@injectStores(stores)
@observer
class DistributionContainer extends Component {
  static propTypes = {
    quantiles: PropTypes.array.isRequired,
    total: PropTypes.number,
    scoresStore: MobxTypes.observableObject.isRequired,
    history: PropTypes.object.isRequired,
  };

  static defaultProps = {
    total: 1,
  };

  _handleClick = ({ activePayload: [{ payload: { segmentId } }] }) => {
    const { history, scoresStore } = this.props;

    history.push(`/scores/${scoresStore.currentScoreId}/segments/${segmentId}`);
  };

  render () {
    const { quantiles, total } = this.props;

    return (
      <Distribution
        quantiles={quantiles}
        total={total}
        onClick={this._handleClick}
      />
    );
  }
}

export default DistributionContainer;
