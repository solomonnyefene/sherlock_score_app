import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import lookup from 'decorators/simple_lookup';
import TopUsers from 'features/dashboard/components/top_users';
import Loading from 'components/loading';

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/dashboard/top_users`;
};

@lookup({ path })
@observer
class TopUsersContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    lookup: PropTypes.object,
  };

  render () {
    const { scoresStore, lookup } = this.props;
    const score = scoresStore.currentScore;

    if (!lookup) {
      return <Loading />;
    }

    return (
      <TopUsers topUsers={lookup.top_users} />
    );
  }
}

export default TopUsersContainer;

