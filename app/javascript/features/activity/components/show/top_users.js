import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Table from 'components/table/simple';
import styles from './top_accounts.module.scss';
import { round } from 'util/format';

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 270
  },
  {
    name: 'Total Events',
    type: 'number',
    width: 100
  },
  {
    name: 'Score',
    type: 'donut'
  }
];

class TopUsers extends Component {
  static propTypes = {
    topUsers: PropTypes.array.isRequired
  };

  render() {
    const { topUsers } = this.props;
    const data = topUsers
      .map(
        ({
          id,
          tracking_id,
          display_name_with_group,
          email,
          count,
          score,
          ...score_change
        }) => [
          { id, tracking_id, email, display_name_with_group },
          count,
          round(score * 100, 1),
          { ...score_change, score }
        ]
      )
      .slice(0, 20);

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <h1 className={styles.header}>Top users</h1>
        <Table sortable={false} data={data} columns={COLUMNS} />
      </div>
    );
  }
}

export default TopUsers;
