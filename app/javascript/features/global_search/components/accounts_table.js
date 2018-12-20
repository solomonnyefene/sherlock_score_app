import React from 'react';

import Table from 'components/new_table';
import { Company, NumberCell, Donut } from 'components/new_table/cells';
import { numeric, round } from 'util/format';

const COLS = [
  {
    id: 'name',
    name: '🏢 Accounts',
    width: 240,
    render: ({ row: { _original } }) => <Company value={_original} />,
    accessor: row => row.company,
  },
  {
    id: 'activeUsers',
    name: 'Active users',
    width: 125,
    render: ({ value }) => <NumberCell value={numeric(round(value, 0))} />,
    accessor: row => row.active_users,
  },
  {
    id: 'score',
    name: 'Avg score',
    width: 125,
    render: ({ value }) => <Donut value={round(value * 100, 1)} />,
    accessor: row => row.score,
  },
];

export default ({ results }) => !results || !results.length || (
  <Table
    columns={COLS}
    data={results}
    showPagination={false}
    pageSize={results.length}
    sortable={false}
    thin
  />
);
