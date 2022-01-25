import React from 'react';

import emoji from './../../../../../public/emoji_one.png';
import Table from 'components/new_table';

export default () => {
  const style = {
    display: 'inline-block',
    width: '30px',
    margin: '10px',
    marginRight: '20px',
  };
  const columns = [
    {
      id: 'name',
      name: '',
      width: 490,
      render: () => (
        <span>
          <img src={emoji} style={style} />
          <span>Unfortunately - no results found. Try your search again</span>
        </span>
      ),
      accessor: (row) => row.company,
    },
  ];
  const results = [{ name: '' }];

  return (
    <Table
      columns={columns}
      showPagination={false}
      data={results}
      pageSize={results.length}
      thin
    />
  );
};
