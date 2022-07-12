import React from 'react';
import { observer } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { withRouter } from 'react-router-dom';
import QueryString from 'query-string';
import find from 'lodash/find';

import Index from 'features/users/components/index';
import lookup from 'decorators/simple_lookup';
import { track } from 'util/track';

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/users-segments`;
};

const shouldUpdate = (prevProps, props) =>
  prevProps.currentScore.id !== props.currentScore.id;

const stores = {
  segmentsStore: 'segmentsStore',
  activationsStore: 'activationsStore',
};

@withRouter
@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
class Users extends React.Component {
  state = {
    loading: false,
    isDeletedSegment: false
  };

  constructor(props) {
    super(props);

    if (
      !this.props.location.search ||
      !QueryString.parse(this.props.location.search).segment
    ) {
      this.props.history.push({
        pathname: `/scores/${this.props.scoresStore.currentScoreId}/users`,
        search: `?segment=active`,
      });
    }
  }

  componentDidMount() {
    analytics.track('User overview viewed');
    this.props.activationsStore.activations.loadActivations();
  }

  get selectedSegmentId() {
    if (!this.props.location.search) {
      return -1;
    }

    const query = QueryString.parse(this.props.location.search);

    if (!query || !query.segment) {
      return -1;
    }

    switch (query.segment) {
      case 'all':
        return null;
      case 'active':
        return -1;
    }

    return parseInt(query.segment);
  }

  onSelectSegment = (id) => {
    if (this.resetPagination) {
      this.resetPagination();
    }

    this.setState({
      showFilters: false,
      showCreateSegment: false,
    });

    let parsedId = id;
    switch (id) {
      case null:
        parsedId = 'all';
        break;
      case -1:
        parsedId = 'active';
    }

    this.props.history.push({
      pathname: `/scores/${this.props.scoresStore.currentScoreId}/users`,
      search: `?segment=${parsedId}`,
    });
  };

  onCreateSegment = (id) => {
    this.onSelectSegment(id);
    this.reloadData();
  };

  onDeleteSegment = (id) => {
    const { segmentsStore } = this.props;
    const segmentId = id || this.selectedSegmentId;

    segmentsStore.segments.deleteSegment(segmentId).then(() => {
      track('User segment deleted');
      this.onSelectSegment(null);
      this.reloadData();
      this.setState({isDeletedSegment: true})
    });
  };

  onClickActivationSettings = () => {
    const {
      history,
      scoresStore: { currentScoreId },
    } = this.props;

    history.push(`/scores/${currentScoreId}/users/activation`);
  };

  onEditClick = () => {
    const {
      history,
      scoresStore: { currentScoreId },
    } = this.props;

    return history.push(`/scores/${currentScoreId}/edit`);
  };

  registerResetFn = (fn) => {
    this.resetPagination = fn;
  };

  reloadData = () => {
    this.setState({ loading: true });

    return this.props.reload().then(() => this.setState({ loading: false }));
  };

  render() {
    const { loading } = this.state;
    const { total_users, total_active_users, segments } =
      this.props.lookup || {};
    const { by } = QueryString.parse(this.props.location.search);

    const {
      product,
      activationsStore,
      scoresStore: {
        currentScoreId,
        currentScore: { name },
      },
    } = this.props;

    const hasActivation = Boolean(
      find(activationsStore.activations.items, (item) => item.scope === 'user')
    );

    return (
      <Index
        scope="users"
        totalCount={total_users}
        totalActiveCount={total_active_users}
        loading={loading}
        product={product}
        segments={segments}
        selectedSegmentId={this.selectedSegmentId}
        onSelectSegment={this.onSelectSegment}
        onCreateSegment={this.onCreateSegment}
        onDeleteSegment={this.onDeleteSegment}
        isDeletedSegment={this.state.isDeletedSegment}
        onClickActivationSettings={this.onClickActivationSettings}
        onEditClick={this.onEditClick}
        by={by}
        hasActivation={hasActivation}
        scoreId={currentScoreId}
        scoreName={name}
      />
    );
  }
}

export default Users;
