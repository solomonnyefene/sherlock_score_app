import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';
import { v4 as uuid } from 'uuid';
import ReactTooltip from 'react-tooltip';


import Table from 'components/new_table';
import { round, numeric, lastActive, tenure, percentage } from 'util/format';
import {
  Company,
  Donut,
  ScoreChange,
  Percent,
} from 'components/new_table/cells';

@observer
class AccountsTable extends React.Component {
  static propTypes = {
    accounts: PropTypes.array,
    lookback: PropTypes.number,
    total: PropTypes.number,
    perPage: PropTypes.number,
    currentPage: PropTypes.number,
    isLoading: PropTypes.bool,
    handleSort: PropTypes.func,
    handleOffset: PropTypes.func,
    customTraits: PropTypes.array,
    onChangeColumnSelection: PropTypes.func,
    exportTable: PropTypes.func,
  };

  static defaultProps = {
    handleSort: noop,
    onChangeColumnSelection: noop,
    isLoading: false,
  };

  handleSort = ([{ id, desc }]) => {
    const { handleSort } = this.props;
    handleSort({ by: id, order: desc ? 'DESC' : 'ASC' });
  };

  onPageChange = (page) => {
    this.props.handleOffset((page - 1) * this.props.perPage);
  };

  getRecentAdoptionTitle = () => {
    const { lookback } = this.props;

    switch (lookback) {
      case 1:
        return 'Adoption - yesterday';
      case 7:
        return 'Adoption - last 7 days';
      case 30:
        return 'Adoption - last 30 days';
      default:
        return 'Adoption';
    }
  };

  getColumns = () => {
    const cols = JSON.parse(localStorage.getItem('account_traits'));

    return [
      {
        id: 'name',
        name: 'Account',
        type: 'company',
        width: 280,
        show: true,
        group: 'sherlock',
        accessor: (row) => row.name,
        render: ({ row }) => <Company value={row._original} />,
      },
      {
        id: 'owner_name',
        name: 'Owner',
        type: 'normal',
        width: 280,
        show: !cols || cols.indexOf('owner_name') !== -1,
        group: 'sherlock',
        accessor: (row) => row.owner_name,
        render: ({ row }) => (<>{row.owner_name || '-'}</> ),
      },
      {
        id: 'score',
        name: 'Score',
        type: 'donut',
        centered: true,
        width: 130,
        show: true,
        group: 'sherlock',
        accessor: (row) => row.score,
        render: ({ row }) => <Donut value={round(row.score * 100, 1)} />,
      },
      {
        id: 'score_change',
        name: 'Change',
        type: 'scoreChange',
        width: 130,
        show: true,
        group: 'sherlock',
        accessor: (row) => row.score_change,
        render: ({ row }) => <ScoreChange value={row.score_change} />,
      },
      {
        id: 'activation_rate',
        name: 'Activation',
        type: 'percent',
        width: 150,
        show: !cols || cols.indexOf('activation_rate') !== -1,
        group: 'sherlock',
        accessor: (row) => row.activation_rate,
        render: ({ row }) => (
          <Percent value={round((row.activation_rate || 0) * 100, 1)} />
        ),
      },
      {
        id: 'active_users',
        name: 'Active Users',
        type: 'number',
        width: 130,
        show: !cols || cols.indexOf('active_users') !== -1,
        group: 'sherlock',
        accessor: (row) => row.active_users,
        render: ({ row }) => numeric(round(row.active_users || 0, 0)),
      },
      {
        id: 'total_users',
        name: 'Total Users',
        type: 'number',
        width: 130,
        show: !cols || cols.indexOf('total_users') !== -1,
        group: 'sherlock',
        accessor: (row) => row.total_users,
        render: ({ row }) => numeric(row.total_users),
      },
      {
        id: 'active_user_percentage',
        name: 'Active Users %',
        type: 'percent',
        width: 150,
        show: !cols || cols.indexOf('active_user_percentage') !== -1,
        group: 'sherlock',
        accessor: (row) => row.active_user_percentage,
        render: ({ row }) => percentage(Number(row.active_user_percentage)),
      },
      {
        id: 'last_seen',
        name: 'Last Active',
        type: 'normal',
        width: 130,
        show: cols && cols.indexOf('last_seen') !== -1,
        group: 'sherlock',
        accessor: (row) => row.last_seen,
        render: ({ row }) => lastActive(row.last_seen),
      },
      {
        id: 'first_seen',
        name: 'Tenure',
        type: 'normal',
        width: 130,
        show: cols && cols.indexOf('first_seen') !== -1,
        group: 'sherlock',
        accessor: (row) => row.first_seen,
        render: ({ row }) => tenure(row.first_seen),
      },
      {
        id: 'adoption_rate_recent',
        name: this.getRecentAdoptionTitle(),
        type: 'percent',
        width: 200,
        show: cols && cols.indexOf('adoption_rate_recent') !== -1,
        group: 'sherlock',
        accessor: (row) => row.adoption_rate_recent,
        render: ({ row }) => percentage(Number(row.adoption_rate_recent)),
      },
      {
        id: 'adoption_rate_overall',
        name: 'Adoption - All time',
        type: 'percent',
        width: 180,
        show: cols && cols.indexOf('adoption_rate_overall') !== -1,
        group: 'sherlock',
        accessor: (row) => row.adoption_rate_overall,
        render: ({ row }) => percentage(Number(row.adoption_rate_overall)),
      },
      {
        id: 'frequency',
        name: 'Frequency',
        type: 'percent',
        width: 180,
        show: cols && cols.indexOf('frequency') !== -1,
        group: 'sherlock',
        accessor: (row) => row.frequency,
        render: ({ row }) => row.frequency || '',
      },
      {
        id: 'raw_score',
        name: 'Raw Engagement Score',
        type: 'number',
        width: 180,
        show: cols && cols.indexOf('raw_score') !== -1,
        group: 'sherlock',
        accessor: (row) => row.raw_score,
        render: ({ row }) => row.raw_score || '',
      },
    ];
  };

  render() {
    const {
      accounts,
      isLoading,
      total,
      perPage,
      currentPage,
      totalPages,
      customTraits,
      onChangeColumnSelection,
      exportTable,
    } = this.props;

    const columns = [...this.getColumns(), ...customTraits];
    return (
      !isLoading && (
        <div>
          <Table
            selectColumns
            columns={columns}
            data={accounts}
            sortable
            onSortedChange={this.handleSort}
            initialSortBy="score"
            initialSortDirection="DESC"
            defaultSorted={[
              {
                id: 'name',
                desc: true,
              },
            ]}
            title={`${numeric(total)} total accounts`}
            fixedColumn
            manual
            page={currentPage}
            pages={totalPages}
            pageSize={Math.min(perPage, total)}
            total={total}
            allowOverflow={true}
            onPageChange={this.onPageChange}
            onChangeColumnSelection={onChangeColumnSelection}
            columnSelectionHeader="Account traits"
            exportTable={exportTable}
          />
        </div>
      )
    );
  }
}

export default AccountsTable;
