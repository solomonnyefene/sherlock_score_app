import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from './header';
import Table from 'components/table/simple';
import styles from './top_users.scss';
import { round } from 'util/format';

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 400,
    render: ({ id, email }) => ({ id, email })
  },
  {
    name: 'Score',
    type: 'donut',
    render: ({ score }) => round((score * 100), 1)
  }
];

class TopUsers extends Component {
  render () {
    const { topUsers } = this.props;

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top users" />
        <Table data={topUsers} columns={COLUMNS} />
      </div>
    );
  }
}

export default TopUsers;
