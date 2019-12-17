import React from 'react';

import Table from 'components/new_table';
import { Event, NumberCell } from 'components/new_table/cells';
import { numeric, round } from 'util/format';

export default ({ results, closeResults, lookback }) => {
  const lookbackLabel = lookback === 1 ? 'Yesterday' : `Last ${lookback} days`;

  const columns = [
    {
      id: 'name',
      name: `⚡ Events – ${lookbackLabel}`,
      width: 240,
      render: ({ row: { _original } }) => (
        <div
          css={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}
        >
          <Event value={_original} onClick={closeResults} />
        </div>
      ),
      accessor: row => row.name
    },
    {
      id: 'user_count',
      name: 'Users',
      width: 125,
      render: ({ value }) => <NumberCell value={numeric(round(value, 0))} />,
      accessor: row => row.user_count
    },
    {
      id: 'count',
      name: 'Total events',
      width: 125,
      render: ({ value }) => <NumberCell value={numeric(round(value, 0))} />,
      accessor: row => row.count
    }
  ];

  return (
    !results ||
    !results.length || (
      <Table
        columns={columns}
        data={results}
        showPagination={false}
        pageSize={results.length}
        sortable={false}
        thin
      />
    )
  );
};
