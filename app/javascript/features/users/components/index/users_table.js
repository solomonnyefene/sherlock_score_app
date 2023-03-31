import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';

import Table from 'components/new_table';
import { round, numeric, lastActive, tenure, percentage } from 'util/format';
import {
  Identity,
  Donut,
  ScoreChange,
  Percent,
  AccountLink,
} from 'components/new_table/cells';

@observer
class UsersTable extends React.Component {
  static propTypes = {
    users: PropTypes.array.isRequired,
    lite: PropTypes.bool,
    lookback: PropTypes.number,
    total: PropTypes.number,
    perPage: PropTypes.number,
    currentPage: PropTypes.number,
    isLoading: PropTypes.bool,
    handleSort: PropTypes.func,
    handleOffset: PropTypes.func,
    onChangeColumnSelection: PropTypes.func,
    customTraits: PropTypes.array,
    exportTable: PropTypes.func,
    showGroup: PropTypes.bool,
  };

  static defaultProps = {
    handleSort: () => {},
    onChangeColumnSelection: () => {},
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
    const { showGroup } = this.props;
    const cols = JSON.parse(localStorage.getItem('user_traits'));

    return [
      {
        id:'display_name',
        name: 'User',
        type: 'identity',
        width: 280,
        show: true,
        group: 'sherlock',
        accessor: (row) => row.display_name,
        render: ({ row }) => (
          <Identity value={row._original} showGroup={showGroup} />
        ),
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
        id: 'last_seen',
        name: 'Last Active',
        type: 'normal',
        width: 130,
        show: !cols || cols.indexOf('last_seen') !== -1,
        group: 'sherlock',
        accessor: (row) => row.last_seen,
        render: ({ row }) => lastActive(row.last_seen),
      },
      {
        id: 'first_seen',
        name: 'Tenure',
        type: 'normal',
        width: 130,
        show: !cols || cols.indexOf('first_seen') !== -1,
        group: 'sherlock',
        accessor: (row) => row.first_seen,
        render: ({ row }) => tenure(row.first_seen),
      },
      {
        id: 'adoption_rate_recent',
        name: this.getRecentAdoptionTitle(),
        type: 'percent',
        width: 250,
        show: cols && cols.indexOf('adoption_rate_recent') !== -1,
        group: 'sherlock',
        accessor: (row) => row.adoption_rate_recent,
        render: ({ row }) => percentage(Number(row.adoption_rate_recent)),
      },
      {
        id: 'adoption_rate_overall',
        name: 'Adoption - All time',
        type: 'percent',
        width: 250,
        show: cols && cols.indexOf('adoption_rate_overall') !== -1,
        group: 'sherlock',
        accessor: (row) => row.adoption_rate_overall,
        render: ({ row }) => percentage(Number(row.adoption_rate_overall)),
      },
      {
        id: 'group_name',
        name: 'Account',
        type: 'accountLink',
        width: 180,
        show: cols && cols.indexOf('group_name') !== -1,
        group: 'sherlock',
        accessor: (row) => row.group_name,
        render: ({ row }) => (
          <AccountLink name={row.group_name} id={row._original.group_id} />
        ),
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
        name: 'Raw Engagment Score',
        type: 'percent',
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
      users,
      isLoading,
      total,
      perPage,
      currentPage,
      totalPages,
      customTraits = [],
      onChangeColumnSelection,
      exportTable,
      lite,
      title,
    } = this.props;

    const columns = [...this.getColumns(), ...customTraits];

    return (
      !isLoading && (
        <div>
          <Table
            selectColumns
            columns={columns}
            data={users}
            sortable
            onSortedChange={this.handleSort}
            initialSortBy="score"
            initialSortDirection="DESC"
            defaultSorted={[
              {
                id: 'display_name',
                desc: true,
              },
            ]}
            title={title || `${numeric(total)} total users`}
            fixedColumn
            manual
            page={currentPage}
            pages={totalPages}
            pageSize={Math.min(perPage, total)}
            total={total}
            onPageChange={this.onPageChange}
            onChangeColumnSelection={onChangeColumnSelection}
            columnSelectionHeader="User traits"
            selectColumns={!lite}
            exportTable={lite ? null : exportTable}
          />
        </div>
      )
    );
  }
}

export default UsersTable;
