import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import Updating from 'features/segments/components/show/updating';

const POLL_INTERVAL = 3000;

const stores = {
  scoresStore: 'scoresStore',
  segmentsStore: 'segmentsStore',
};

@injectStores(stores)
@observer
class UpdatingContainer extends Component {
  static propTypes = {
    id: PropTypes.string.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    segmentsStore: MobxTypes.observableObject.isRequired,
  };

  componentDidMount () {
    this._fetchStatus();
  }

  _fetchStatus = () => {
    const { segmentsStore, id, history } = this.props;
    const segment = segmentsStore.segments.get(id);

    if (segment.isUpdating) {
      setTimeout(() => (
        segmentsStore.segments.loadSegments().then(this._fetchStatus)
      ), POLL_INTERVAL);
    } else {
      window.location.reload();
    }
  };

  render () {
    return <Updating />;
  }
}

export default UpdatingContainer;
