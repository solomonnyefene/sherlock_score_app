import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';

import Paginator from 'components/paginator';
import Table from 'components/new_table';
import { round, numeric, lastActive, tenure } from 'util/format';
import LoadingTable from 'components/loading/table';
import styles from './users_table.scss';
import { NumberCell } from 'components/new_table/cells';
import Percent from 'components/table/cells/percent.js';
import ScoreChange from 'components/table/cells/score_change.js';
import Donut from 'components/table/cells/donut.js';
import Identity from 'components/table/cells/identity.js';

const COLUMNS = [
  {
    id: 'display_name',
    name: 'User',
    type: 'identity',
    width: 280,
    accessor: row => row.display_name,
    render: ({ row }) => <Identity cellData={row._original} />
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
    width: 120,
    accessor: row => row.score_change,
    render: ({ row }) => <ScoreChange cellData={row.score_change}/>
      
  },
  {
    id: 'activation_rate',
    name: 'Activation',
    type: 'percent',
    width: 120,
    accessor: row => row.activation_rate,
    render: ({ row }) => <Percent cellData={round((row.activation_rate || 0) * 100, 1)}/>
  },
  {
    id: 'last_seen',
    name: 'Last Active',
    type: 'normal',
    width: 120,
    accessor: row => row.last_seen,
    render: ({ row }) => <div>{lastActive(row.last_seen)}</div>
  },
  {
    id: 'first_seen',
    name: 'Tenure',
    type: 'normal',
    width: 120,
    accessor: row => row.first_seen,
    render: ({ row }) => <div>{tenure(row.first_seen)}</div>
  }
];


@observer
class UsersTable extends React.Component {
  static propTypes = {
    users: PropTypes.array.isRequired,
    total: PropTypes.number,
    perPage: PropTypes.number,
    currentPage: PropTypes.number,
    isLoading: PropTypes.bool,
    handleSort: PropTypes.func,
    handleOffset: PropTypes.func
  };

  static defaultProps = {
    handleSort: () => {},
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
      users,
      isLoading,
      total,
      perPage,
      currentPage,
      totalPages
    } = this.props;

    if (isLoading) {
      return <LoadingTable rows={users.length} columns={5} styles={styles} />;
    }

    return (
      <div>
        <div className={styles.tableTitle}>
          <h5>{numeric(total)} total users</h5>
        </div>
        <Table
          columns={COLUMNS}
          data={users}
          sortable={true}
          onSort={this.handleSort}
          initialSortBy="score"
          initialSortDirection="DESC"
          defaultSorted={[
            {
              id: 'display_name',
              desc: true,
            },
          ]}
          fixedColumn
        />
        {/* <div>
          <Paginator
            onPageChange={this.onPageChange}
            total={total}
            perPage={perPage}
            totalPages={totalPages}
            currentPage={currentPage}
          />
        </div> */}
      </div>
    );
  }
}

export default UsersTable;
