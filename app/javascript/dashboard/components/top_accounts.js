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
    const { groups = [], total } = data

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top Accounts" />
        <Table
          loading={loading}
          loaderColumns={COLUMNS}
          onSort={onSort}
          initialSortBy="score"
          initialSortDirection="DESC"
          data={groups}
          columns={COLUMNS} />
      </div>
    );
  }
}

export default TopAccounts;
