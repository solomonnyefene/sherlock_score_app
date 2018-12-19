import React from 'react';

import Table from 'components/new_table';
import { Event, NumberCell } from 'components/new_table/cells';
import { numeric, round } from 'util/format';

const COLS = [
  {
    id: 'name',
    name: '⚡ Events',
    width: 240,
    render: ({ row: { _original } }) => <Event value={_original} />,
    accessor: row => row.name,
  },
  {
    id: 'activeUsers',
    name: 'Active users',
    width: 125,
    render: ({ value }) => <NumberCell value={numeric(round(value, 0))} />,
    accessor: row => row.active_users,
  },
  {
    id: 'totalEvents',
    name: 'Total events',
    width: 125,
    render: ({ value }) => <NumberCell value={numeric(round(value, 0))} />,
    accessor: row => row.events,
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
