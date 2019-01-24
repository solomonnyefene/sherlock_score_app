import React from 'react';
import PropTypes from 'prop-types';

import ConnectSegmentComponent from 'features/registration/components/connect_segment';

class ConnectSegment extends React.Component {
  static propTypes = {
    apiKey: PropTypes.string.isRequired,
  };

  render() {
    const { apiKey } = this.props;

    return (
      <ConnectSegmentComponent apiKey={apiKey} />
    );
  };
}

export default ConnectSegment;
