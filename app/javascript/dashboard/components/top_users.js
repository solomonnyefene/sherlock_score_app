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
    width: 300,
    render: ({ id, email }) => ({ id, email })
  },
  {
    name: 'Score',
    type: 'donut',
    render: ({ score }) => round((score * 100), 1)
  },
  {
    name: "Change",
    type: 'scoreChange',
    render: ({ scoreChange, scoreLastPeriod, score }) => ({ score_change: scoreChange, score_last_period: scoreLastPeriod, score })
  }
];

class TopUsers extends Component {
  static propTypes = {
    users: PropTypes.array.isRequired
  }
  render () {
    const { users } = this.props

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top users" />
        {users.length > 0 ? (
          <Table sortable={false} data={users} columns={COLUMNS} />
        ):(
          <div className={styles.blankMessage}>
            <i className={classNames('fas', 'fa-users', styles.icon)}></i>
            <h1>Missing something?</h1>
            <p>This is either a <a href="mailto:support@sherlockscore.com">technical glitch</a> or...<br />you have some very shy users</p>
          </div>
        )}
      </div>
    );
  }
}

export default TopUsers;
