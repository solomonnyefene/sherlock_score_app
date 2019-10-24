import React from 'react';

import Table from 'components/new_table';
import { round } from 'util/format';
import { Company, Identity, Donut } from 'components/new_table/cells';

export default ({ displayScope, data }) => {
  const IdentityComponent = displayScope === 'user' ? Identity : Company;

  const columns = [
    {
      id: 'name',
      name: displayScope,
      render: ({ row }) => <IdentityComponent value={row._original} />,
      accessor: row => row.name
    },
    {
      id: 'score',
      name: 'Score',
      render: ({ row }) => <Donut value={round(row.score * 100, 1)} />,
      accessor: row => row.score
    }
  ];

  return (
    <Table
      data={data}
      columns={columns}
      showPagination={false}
      pageSize={data && data.length ? 10 : 0}
    />
  );
};
