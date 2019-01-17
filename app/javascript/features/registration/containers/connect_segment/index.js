import React from 'react';

import { injectStores } from 'lib/stores';
import ConnectSegmentComponent from 'features/registration/components/connect_segment';

const stores = {
  registrationsStore: 'registrationsStore',
};

@injectStores(stores)
class ConnectSegment extends React.Component {
  render() {
    const { apiKey } = this.props;

    return (
      <ConnectSegmentComponent apiKey={apiKey} />
    );
  };
}

export default ConnectSegment;
