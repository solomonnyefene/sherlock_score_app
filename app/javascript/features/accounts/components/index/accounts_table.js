import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';

import Table from 'components/new_table';
import { round, numeric, percentage } from 'util/format';
import LoadingTable from 'components/loading/table';
import styles from './accounts_table.scss';
import { Company, Donut, ScoreChange, Percent } from 'components/new_table/cells';

const COLUMNS = [
  {
    id: 'name',
    name: 'Company',
    type: 'company',
    width: 280,
    show: true,
    group: 'sherlock',
    accessor: row => row.name,
    render: ({ row }) => <Company value={row._original} />
  },
  {
    id: 'score',
    name: 'Score',
    type: 'donut',
    centered: true,
    width: 130,
    show: true,
    group: 'sherlock',
    accessor: row => row.score,
    render: ({ row }) => <Donut value={round(row.score * 100, 1)} />
  },
  {
    id: 'score_change',
    name: 'Change',
    type: 'scoreChange',
    width: 130,
    show: true,
    group: 'sherlock',
    accessor: row => row.score_change,
    render: ({ row }) => <ScoreChange value={row.score_change}/>  
  },
  {
    id: 'activation_rate',
    name: 'Activation',
    type: 'percent',
    width: 150,
    show: true,
    group: 'sherlock',
    accessor: row => row.activation_rate,
    render: ({ row }) => <Percent value={round((row.activation_rate || 0) * 100, 1)} />
  },
  {
    id: 'active_users',
    name: 'Active Users',
    type: 'number',
    width: 130,
    show: true,
    group: 'sherlock',
    accessor: row => row.active_users,
    render: ({ row }) => numeric(round(row.active_users || 0, 0))
  },
  {
    id: 'total_users',
    name: 'Total Users',
    type: 'number',
    width: 130,
    show: true,
    group: 'sherlock',
    accessor: row => row.total_users,
    render: ({ row }) => numeric(row.total_users)
  },
  {
    id: 'active_user_percentage',
    name: 'Active Users %',
    type: 'percent',
    width: 150,
    show: true,
    group: 'sherlock',
    accessor: row => row.active_user_percentage,
    render: ({ row }) => percentage(Number(row.active_user_percentage))
  }
];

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
  };

  static defaultProps = {
    handleSort: noop,
    onChangeColumnSelection: noop,
    isLoading: false
  };

  handleSort = ({ sortBy, sortDirection }) => {
    const { handleSort } = this.props;

    handleSort({ by: sortBy, order: sortDirection });
  };

  onPageChange = (page) => {
    this.props.handleOffset((page - 1) * this.props.perPage);
  };

  getRecentAdoptionTitle = () => {
    const {
      lookback,
    } = this.props;

    switch(lookback) {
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
    return [
      ...COLUMNS,
      {
        id: 'adoption',
        name: this.getRecentAdoptionTitle(),
        type: 'percent',
        width: 200,
        show: false,
        group: 'sherlock',
        accessor: row => row.adoption,
        render: ({ row: { _original } }) => {
          const {
            recently_scored_events,
            scoring_profile_events,
          } = _original;
    
          return percentage(recently_scored_events / scoring_profile_events);
        },
      },
      {
        id: 'overall_adoption',
        name: 'Adoption - All time',
        type: 'percent',
        width: 180,
        show: false,
        group: 'sherlock',
        accessor: row => row.overall_adoption,
        render: ({ row: { _original } }) => {
          const {
            overall_scored_events,
            scoring_profile_events,
          } = _original;
    
          return percentage(overall_scored_events / scoring_profile_events);
        },
      },
    ];
  };

  render () {
    const {
      accounts,
      isLoading,
      total,
      perPage,
      currentPage,
      totalPages,
      customTraits,
      onChangeColumnSelection,
    } = this.props;

    if (isLoading) {
      return <LoadingTable rows={accounts.length} columns={5} styles={styles} />;
    }

    const columns = [
      ...this.getColumns(),
      ...customTraits,
    ];

    return (
      <div>
        <Table
          selectColumns
          columns={columns}
          data={accounts}
          sortable
          onSort={this.handleSort}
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
          onPageChange={this.onPageChange}
          onChangeColumnSelection={onChangeColumnSelection}
        />
      </div>
    );
  }
}

export default AccountsTable;
