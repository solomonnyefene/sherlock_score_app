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
    selectedSegmentId: null,
    redirectToCreateSegment: false
  };

  componentDidMount () {
    analytics.track('User overview viewed');
  }

  onSettingsClick = () => {
    this.setState(prevState => ({ showSettings: !prevState.showSettings }));
  };

  onSelectSegment = (id) => {
    this.setState({ selectedSegmentId: id })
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
