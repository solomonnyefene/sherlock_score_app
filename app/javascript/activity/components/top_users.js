import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from 'dashboard/components/header';
import Table from 'components/table/simple';
import styles from 'dashboard/components//top_users.scss';
import { round } from 'util/format'

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 300
  },
  {
    name: 'Total Events'
  },
  {
    name: 'Score',
    type: 'donut'
  },
  {
    id: 'score_change',
    name: "Change",
    type: 'scoreChange'
  }
];

class TopUsers extends Component {
  static propTypes = {
    topUsers: PropTypes.array.isRequired
  };

  render () {
    const { topUsers } = this.props;
    const data = topUsers.map(({ id, email, count, score, ...score_change }) => [
      { id, email }, count, round(score * 100, 1), { ...score_change, score }
    ]);

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top users" />
        <Table data={data} columns={COLUMNS} />
      </div>
    );
  }
}

export default TopUsers;
