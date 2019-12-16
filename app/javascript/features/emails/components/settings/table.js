import React from 'react';
import Select from 'react-select';

import Table from 'components/new_table';

export default ({ data }) => {
  const columns = [
    {
      id: 'traitValue',
      name: 'Trait Values',
      render: ({ value }) => <div>{value}</div>,
      accessor: row => row.traitValues
    },
    {
      id: 'teamMember',
      name: `Sherlock Team Member`,
      render: ({ value }) => (
        <Select placeholder="select a team member" value={value} />
      ),
      accessor: row => row.teamMember
    }
  ];

  return (
    <Table columns={columns} data={data} pageSize={10} showPagination={false} />
  );
};
