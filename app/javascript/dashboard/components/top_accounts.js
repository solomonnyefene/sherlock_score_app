import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from './header';
import styles from './top_accounts.scss';
import Table from 'components/table/simple';
import { round } from 'util/format';
import lookup from 'decorators/lookup';

const COLUMNS = [
  {
    id: 'name',
    name: 'Company',
    type: 'company',
    width: 280,
    render: ({ id, name, tracking_id }) => ({ id, name, trackingId: tracking_id })
  },
  {
    id: 'score',
    name: 'Avg Score',
    type: 'donut',
    width: 100,
    render: ({ score }) => round(score * 100, 1)
  }
];

class TopAccounts extends Component {
  static propTypes = {
    accounts: PropTypes.array
  };

  render () {
    const { accounts } = this.props


    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top Accounts" />
        {accounts.length > 0 ? (
          <Table
            onSort={console.log}
            initialSortBy={accounts.by}
            initialSortDirection={accounts.order}
            data={accounts.result}
            columns={COLUMNS} />
        ):(
          <div className={styles.blankMessage}>
            <i className={classNames('far', 'fa-building', styles.icon)}></i>
            <h1>Want to see your engaged accounts?</h1>
            <p>Go <a href="https://intercom.help/sherlockscore/account-based-engagement/setting-up-for-account-level-engagement-scoring" target="_blank">here</a> to learn how to set up account-based scoring.</p>
          </div>
        )}
      </div>
    );
  }
}

export default TopAccounts;
