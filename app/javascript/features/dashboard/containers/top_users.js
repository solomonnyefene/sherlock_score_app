import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import lookup from 'decorators/simple_lookup';
import TopUsers from 'features/dashboard/components/top_users';
import LoadingTable from 'features/dashboard/components/loading/table';

import styles from 'features/dashboard/components/top_users.scss';

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/dashboard/top_users`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
);

@lookup({ path, shouldUpdate })
@observer
class TopUsersContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    lookup: PropTypes.object,
  };

  render () {
    const { lookup } = this.props;

    if (!lookup) {
      return <LoadingTable rows={10} columns={3} styles={styles} />;
    }

    return (
      <TopUsers topUsers={lookup.top_users} />
    );
  }
}

export default TopUsersContainer;
