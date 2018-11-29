import React from 'react';
import { observer } from 'mobx-react';

import Index from 'features/users/components/index';
import lookup from 'decorators/simple_lookup';

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/users-segments`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
);

@lookup({ path, shouldUpdate })
@observer
class Users extends React.Component {
  state = {
    showFilters: false,
    showSettings: false,
    showCreateSegment: false,
    selectedSegmentId: null,
  };

  componentDidMount () {
    analytics.track('User overview viewed');
  }

  onSettingsClick = () => {
    this.setState(prevState => ({ showSettings: !prevState.showSettings }));
  };

  onSelectSegment = id => {
    if (this.resetPagination) {
      this.resetPagination();
    }

    this.setState({
      selectedSegmentId: id,
      showFilters: false,
      showCreateSegment: false,
    })
  };

  onSaveSettings = () => {
    this.setState({ showSettings: false })
  };

  onCreateSegment = id => {
    this.setState({
      showFilters: false,
    });

    this.onSelectSegment(id);
    this.props.reload();
  };

  onCancelCreateSegment = () => {
    this.setState({ showCreateSegment: false })
  };

  onDeleteSegment = () => {
    const { selectedSegmentId } = this.state;
    const { segmentsStore } = this.props;

    segmentsStore.segments.deleteSegment(selectedSegmentId).then(() => {
      this.onSelectSegment(null);
      this.props.reload();
    });
  };

  registerResetFn = fn => {
    this.resetPagination = fn;
  };

  render() {
    const { selectedSegmentId } = this.state;
    const { total, segments } = this.props.lookup || {};

    return (
      <Index
        scope="users"
        total={total}
        segments={segments}
        selectedSegmentId={selectedSegmentId}
        onSelectSegment={this.onSelectSegment}
      />
    );
  }
}

export default Users;
