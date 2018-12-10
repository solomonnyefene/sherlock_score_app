import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { Redirect } from 'react-router';
import { withRouter } from 'react-router-dom';

import { usersSegmentPath } from 'features/segments/routes/helpers';
import Distribution from 'features/dashboard/components/chart_with_tabs/distribution';

@withRouter
@observer
class DistributionContainer extends Component {
  static propTypes = {
    quantiles: PropTypes.array.isRequired,
    total: PropTypes.number,
    history: PropTypes.object.isRequired,
  };

  static defaultProps = {
    total: 1,
  };

  state = {
    userSegment: null,
    redirectToUserSegment: false,
  };

  _handleClick = ({ activePayload: [{ payload: { segmentId } }] }) => {
    this.setState({
      userSegment: segmentId,
      redirectToUserSegment: true,
    });
  };

  render () {
    const {
      userSegment,
      redirectToUserSegment,
    } = this.state;

    const {
      total,
      quantiles,
    } = this.props;

    if (redirectToUserSegment) {
      return (
        <Redirect to={{
          pathname: usersSegmentPath(),
          state: { selectedSegmentId: userSegment },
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
