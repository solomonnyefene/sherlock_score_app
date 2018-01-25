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
    width: 400
  },
  {
    name: 'Score',
    type: 'donut'
  },
  {
    name: 'Total Events'
  }
];

class TopUsers extends Component {
  render () {
    const { topUsers } = this.props;
    const data = topUsers.map(user => [user.email, round(user.score * 100, 1), user.count]);

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top users" />
        <Table data={data} columns={COLUMNS} />
      </div>
    );
  }
}

export default TopUsers;
