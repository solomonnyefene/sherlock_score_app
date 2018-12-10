import React from 'react';
import { observer } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { withRouter } from 'react-router-dom';
import get from 'lodash/get';

import Index from 'features/users/components/index';
import lookup from 'decorators/simple_lookup';
import { track } from 'util/track';

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/users-segments`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
);

const stores = {
  segmentsStore: 'segmentsStore',
};

@withRouter
@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
class Users extends React.Component {
  state = {
    selectedSegmentId: -1,
  };

  constructor (props) {
    super(props);

    const selectedSegmentId = get(props, 'location.state.selectedSegmentId', -1);

    this.state = {
      selectedSegmentId,
    };
  };

  componentDidMount () {
    analytics.track('User overview viewed');
  };

  onSelectSegment = id => {
    if (this.resetPagination) {
      this.resetPagination();
    }

    this.setState({
      selectedSegmentId: id,
    });
  };

  onCreateSegment = id => {
    this.onSelectSegment(id);
    this.props.reload();
  };

  onDeleteSegment = () => {
    const { selectedSegmentId } = this.state;
    const { segmentsStore } = this.props;

    segmentsStore.segments.deleteSegment(selectedSegmentId).then(() => {
      track('User segment deleted');
      this.onSelectSegment(null);
      this.props.reload();
    });
  };

  registerResetFn = fn => {
    this.resetPagination = fn;
  };

  render() {
    const { selectedSegmentId } = this.state;
    const { product } = this.props;
    const { total_users, total_active_users, segments } = this.props.lookup || {};

    return (
      <Index
        scope="users"
        totalCount={total_users}
        totalActiveCount={total_active_users}
        product={product}
        segments={segments}
        selectedSegmentId={selectedSegmentId}
        onSelectSegment={this.onSelectSegment}
        onCreateSegment={this.onCreateSegment}
        onDeleteSegment={this.onDeleteSegment}
      />
    );
  }
}

export default Users;
