import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { identity } from 'lodash';
import Table from 'components/table/simple';
import EmptyState from 'components/empty_state';
import { round } from 'util/format';

import styles from 'features/dashboard/components/top_users.scss';

const EMPTY_HEADLINE = 'Missing something?';
const EMPTY_DESCRIPTION = 'No top users found.';

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 300,
    render: ({ id, email, tracking_id }) => ({ id, email, tracking_id })
  },
  {
    name: 'Score',
    type: 'donut',
    render: ({ score }) => round((score * 100), 1)
  },
  {
    name: 'Change',
    type: 'scoreChange',
    render: identity
  },
];

class TopUsers extends Component {
  static propTypes = {
    topUsers: PropTypes.array.isRequired,
  };

  _renderContents () {
    const { topUsers } = this.props;

    if (topUsers.length === 0) {
      return (
        <EmptyState
          icon="fa-users"
          headline={EMPTY_HEADLINE}
          description={EMPTY_DESCRIPTION}
        />
      );
    }

    return <Table data={topUsers} columns={COLUMNS} />;
  }

  render () {
    return (
      <div className={styles.container}>
        <h1 className={styles.header}>Top users</h1>
        {this._renderContents()}
      </div>
    );
  }
}

export default TopUsers;
