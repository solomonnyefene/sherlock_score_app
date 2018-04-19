import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from './header';
import Table from 'components/table/simple';
import LoadingTable from './loading_table';
import styles from './top_users.scss';
import { round } from 'util/format';
import lookup from 'decorators/lookup';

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
    render: ({ score_change, score_last_period, score }) => ({ score_change, score_last_period, score })
  }
];

@lookup({
  id: 'dashboardTopUsers',
  path: ({ score }) => `/scores/${score.id}/dashboard/active_users`,
  loader: (
    <LoadingTable
      rows={20}
      columns={COLUMNS}
      classname={classNames(styles.topUsers, styles.cell)}
    />
  )
})
class TopUsers extends Component {
  render () {
    const { data: { topUsers } } = this.props.dashboardTopUsers;

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top users" />
        {topUsers.length > 0 ? (
          <Table data={topUsers} columns={COLUMNS} />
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
