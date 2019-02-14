import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';

import Paginator from 'components/paginator';
import Table from 'components/table/simple';
import { round, numeric } from 'util/format';
import LoadingTable from 'components/loading/table';
import styles from './accounts_table.scss';

const COLUMNS = [
  {
    id: 'name',
    name: 'Company',
    type: 'company',
    width: 280,
    render: ({ id, name }) => ({ id, name })
  },
  {
    id: 'score',
    name: 'Avg Score',
    type: 'donut',
    width: 120,
    render: ({ score }) => round(score * 100, 1)
  },
  {
    id: 'score_change',
    name: 'Change',
    type: 'scoreChange',
    width: 110,
    render: ({ score_change, score_last_period, score }) => ({ score_change, score_last_period, score })
  },
  {
    id: 'total_score',
    name: 'Total Score',
    type: 'number',
    width: 120,
    render: ({ total_score }) => numeric(round((total_score || 0) * 100, 0))
  },
  {
    id: 'activation_rate',
    name: 'Activation',
    type: 'percent',
    width: 120,
    render: ({ activation_rate }) => round((activation_rate || 0) * 100, 1)
  },
  {
    id: 'active_users',
    name: 'Active Users',
    type: 'number',
    width: 120,
    render: ({ active_users }) => numeric(round(active_users || 0, 0))
  },
  {
    id: 'total_users',
    name: 'Total Users',
    type: 'number',
    width: 120,
    render: ({ total_users }) => numeric(total_users)
  },
  {
    id: 'active_user_percentage',
    name: '% Of Users Active',
    type: 'percent',
    render: ({ active_user_percentage }) => round(active_user_percentage*100, 1)
  }
];

@observer
class AccountsTable extends React.Component {
  static propTypes = {
    accounts: PropTypes.array,
    total: PropTypes.number,
    perPage: PropTypes.number,
    currentPage: PropTypes.number,
    isLoading: PropTypes.bool,
    handleSort: PropTypes.func,
    handleOffset: PropTypes.func
  };

  static defaultProps = {
    handleSort: noop,
    isLoading: false
  };

  handleSort = ({ sortBy, sortDirection }) => {
    const { handleSort } = this.props;

    handleSort({ by: sortBy, order: sortDirection });
  };

  onPageChange = (page) => {
    this.props.handleOffset((page - 1) * this.props.perPage);
  };

  render () {
    const {
      accounts,
      isLoading,
      total,
      perPage,
      currentPage,
      totalPages
    } = this.props;

    if (isLoading) {
      return <LoadingTable rows={accounts.length} columns={5} styles={styles} />;
    }

    return (
      <div>
        <div className={styles.tableTitle}>
          <h5>{numeric(total)} total accounts</h5>
        </div>
        <Table
          columns={COLUMNS}
          data={accounts}
          sortable={true}
          onSort={this.handleSort}
          initialSortBy="score"
          initialSortDirection="DESC"
          fixedColumn
        />
        <div>
          <Paginator
            onPageChange={this.onPageChange}
            total={total}
            perPage={perPage}
            totalPages={totalPages}
            currentPage={currentPage}
          />
        </div>
      </div>
    );
  }
}

export default AccountsTable;
