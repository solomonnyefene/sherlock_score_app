import React from 'react';

import Table from 'components/new_table';
import { round } from 'util/format';
import { Identity, Donut, ScoreChange } from 'components/new_table/cells';

const COLS = [
  {
    id: 'name',
    name: '👨 Users',
    width: 240,
    render: ({row: { _original }}) => <Identity value={_original} />,
    accessor: row => row.email,
  },
  {
    id: 'score',
    name: 'Score',
    width: 125,
    render: ({ value }) => <Donut value={round(value * 100, 1)} />,
    accessor: row => row.score,
  },
  {
    id: 'change',
    name: 'Change',
    width: 125,
    render: ({ value }) => <ScoreChange value={value} />,
    accessor: row => row.score_change,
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
