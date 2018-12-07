import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { Redirect } from 'react-router';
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

  state = {
    accountSegment: null,
    redirectToAccountSegment: false,
  };

  _handleClick = ({ activePayload: [{ payload: { segmentId } }] }) => {
    this.setState({
      accountSegment: segmentId,
      redirectToAccountSegment: true,
    });
  };

  render () {
    const {
      accountSegment,
      redirectToAccountSegment,
    } = this.state;

    const {
      total,
      quantiles,
      scoresStore,
    } = this.props;

    if (redirectToAccountSegment) {
      return (
        <Redirect to={{
          pathname: `/scores/${scoresStore.currentScoreId}/users`,
          state: { selectedSegmentId: accountSegment },
        }} />
      );
    }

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
