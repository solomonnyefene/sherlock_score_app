import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';

import Table from 'components/new_table';
import { round } from 'util/format';
import LoadingTable from 'components/loading/table';
import styles from './activation_table.module.scss';
import { Company, Donut, Identity } from 'components/new_table/cells';

const ActivationTable = (props) => {
  const {
    accounts,
    isLoading,
    total,
    scope,
    accountPercentage,
    perPage,
    currentPage,
    totalPages,
    onChangeColumnSelection,
    handleSort,
    handleOffset,
    sort,
  } = props;

  const onHandleSort = ([{ id, desc }]) => {
    handleSort({ id, desc, by: id, order: desc ? 'DESC' : 'ASC' });
  };

  const onPageChange = (page) => {
    handleOffset((page - 1) * props.perPage);
  };

  const getColumns = () => {
    const cols = JSON.parse(localStorage.getItem('account_traits'));
    const isAccount = scope === 'account';
    const Info = isAccount ? Company : Identity;

    return [
      {
        id: 'name',
        name: isAccount ? 'Company' : 'Users',
        type: 'company',
        width: 280,
        show: true,
        group: 'sherlock',
        accessor: (row) => row.name,
        render: ({ row }) => <Info value={row._original} />,
      },
      {
        id: 'activation_rate',
        name: 'Activation',
        type: 'percent',
        width: 120,
        show: !cols || cols.indexOf('activation_rate') !== -1,
        group: 'sherlock',
        accessor: (row) => row.activation_rate,
        render: ({ row }) => (
          <span>{round((row.activation_rate || 0) * 100, 1)}%</span>
        ),
      },
      {
        id: 'score',
        name: 'Score',
        type: 'donut',
        centered: true,
        width: 120,
        show: true,
        group: 'sherlock',
        accessor: (row) => row.score,
        render: ({ row }) => <Donut value={round(row.score * 100, 1)} />,
      },
    ];
  };

  const label = scope === 'account' ? 'account' : 'user';

  if (isLoading) {
    return (
      <div style={{ width: '553px' }}>
        <LoadingTable rows={accounts.length} columns={5} />
      </div>
    );
  }

  return (
    <div>
      <Header>
        <Bold>
          {total} {`${label}${total > 1 ? 's' : ''}`}
        </Bold>
        &nbsp;&nbsp;
        <Bar> | </Bar>
        &nbsp;&nbsp;
        <Bold>{accountPercentage}%</Bold>
        &nbsp;&nbsp;of {label}s
      </Header>
      <Table
        columns={getColumns()}
        data={accounts}
        sortable
        onSortedChange={onHandleSort}
        initialSortBy="activation_rate"
        initialSortDirection="DESC"
        defaultSorted={[sort]}
        fixedColumn={false}
        manual
        page={currentPage}
        pages={totalPages}
        pageSize={Math.min(perPage, total)}
        total={total}
        onPageChange={onPageChange}
        onChangeColumnSelection={onChangeColumnSelection}
        columnSelectionHeader="Account traits"
        cleanHeader
        borderless
      />
    </div>
  );
};

const Header = (props) => (
  <h4
    css={{
      fontSize: '0.9em',
      fontWeight: 'normal',
      borderBottom: '2px',
      borderBottomWidth: '2px',
      borderBottomColor: '#dddddd',
      borderBottomStyle: 'solid',
      marginBottom: '1em',
      padding: '1.5em 0',
    }}
    {...props}
  />
);

const Bold = (props) => (
  <strong
    css={{
      fontSize: '1.5em',
    }}
    {...props}
  />
);

const Bar = (props) => <span css={{ fontSize: '1.5em' }} {...props} />;

ActivationTable.propTypes = {
  accounts: PropTypes.array,
  lookback: PropTypes.number,
  total: PropTypes.number,
  accountPercentage: PropTypes.string,
  perPage: PropTypes.number,
  currentPage: PropTypes.number,
  isLoading: PropTypes.bool,
  handleSort: PropTypes.func,
  handleOffset: PropTypes.func,
  customTraits: PropTypes.array,
  onChangeColumnSelection: PropTypes.func,
  sort: PropTypes.object,
};

ActivationTable.defaultProps = {
  handleSort: noop,
  onChangeColumnSelection: noop,
  isLoading: false,
};

export default observer(ActivationTable);
