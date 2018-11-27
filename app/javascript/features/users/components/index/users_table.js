import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import moment from 'moment';

import Paginator from 'components/paginator';
import Table from 'components/table/simple';
import { round, numeric, lastActiveFormat } from 'util/format';
import LoadingTable from 'components/loading/table';
import styles from './activity_table.scss';

const COLUMNS = [
  {
    id: 'email',
    name: 'User',
    type: 'identity',
    width: 280,
    render: ({ id, email }) => ({ id, email })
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
    width: 120,
    render: ({ score_change, score_yesterday, score }) => (
      { score_change, score_yesterday, score }
    )
  },
  {
    id: 'last_seen',
    name: 'Last Seen',
    type: 'normal',
    width: 120,
    render: ({ last_seen }) => lastActiveFormat(last_seen)
  },
  {
    id: 'first_seen',
    name: 'Tenure',
    type: 'normal',
    width: 120,
    render: ({ first_seen }) => first_seen
      ? moment.unix(first_seen / 1000).fromNow(true)
      : 'N/A'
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
          <h5>{numeric(total)} users</h5>
        </div>
        <Table
          columns={COLUMNS}
          data={users}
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

export default UsersTable;
