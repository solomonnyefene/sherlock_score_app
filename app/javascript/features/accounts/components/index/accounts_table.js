import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';

import Paginator from 'components/paginator';
import Table from 'components/new_table';
import { round, numeric } from 'util/format';
import LoadingTable from 'components/loading/table';
import styles from './accounts_table.scss';
import Percent from 'components/table/cells/percent.js';
import ScoreChange from 'components/table/cells/score_change.js';
import Donut from 'components/table/cells/donut.js';
import Company from 'components/table/cells/company.js';

const COLUMNS = [
  {
    id: 'name',
    name: 'Company',
    type: 'company',
    width: 280,
    accessor: row => row.name,
    render: ({ row }) => <Company cellData={row._original} />
  },
  {
    id: 'score',
    name: 'Score',
    type: 'donut',
    width: 120,
    accessor: row => row.score,
    render: ({ row }) => <Donut cellData={round(row.score * 100, 1)} />
  },
  {
    id: 'score_change',
    name: 'Change',
    type: 'scoreChange',
    width: 110,
    accessor: row => row.score_change,
    render: ({ row }) => <ScoreChange cellData={row.score_change}/>  
  },
  {
    id: 'activation_rate',
    name: 'Activation',
    type: 'percent',
    width: 120,
    accessor: row => row.activation_rate,
    render: ({ row }) => <Percent cellData={round((row.activation_rate || 0) * 100, 1)} />
  },
  {
    id: 'active_users',
    name: 'Active Users',
    type: 'number',
    width: 120,
    accessor: row => row.active_users,
    render: ({ row }) => numeric(round(row.active_users || 0, 0))
  },
  {
    id: 'total_users',
    name: 'Total Users',
    type: 'number',
    width: 120,
    accessor: row => row.total_users,
    render: ({ row }) => numeric(row.total_users)
  },
  {
    id: 'active_user_percentage',
    name: '% Of Users Active',
    type: 'percent',
    accessor: row => row.active_user_percentage,
    render: ({ row }) => round(row.active_user_percentage*100, 1)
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
          defaultSorted={[
            {
              id: 'name',
              desc: true,
            },
          ]}
          fixedColumn
        />
      </div>
    );
  }
}

export default AccountsTable;
