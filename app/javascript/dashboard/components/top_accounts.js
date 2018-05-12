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

@lookup({
  id: 'topGroupsQuery',
  path: ({ score }) => `/scores/${score.id}/groups`,
  sortBy: 'score',
  sortDirection: 'DESC',
  limit: 20
})
class TopAccounts extends Component {
  static propTypes = {
    topAccounts: PropTypes.array
  };

  render () {
    const { topGroupsQuery } = this.props
    const { loading, data, onSort, ...paginator } = topGroupsQuery
    const { groups, total } = data
    const tableData = groups || [];

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top Accounts" />
        {tableData.length > 0 ? (
          <Table
            loading={loading}
            loaderColumns={COLUMNS}
            onSort={onSort}
            initialSortBy="score"
            initialSortDirection="DESC"
            data={tableData}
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
