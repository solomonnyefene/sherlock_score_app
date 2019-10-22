import React from 'react';
import Table from 'components/new_table';
import { colors, colorOthers } from 'features/segmentation/components/graph';
import { percentage } from 'util/format';

export default ({ scope, data, active, onSelectTrait }) => {
  const total = data.reduce(
    (acc, currentValue) => (acc += currentValue.occurrence),
    0
  );

  const columns = [
    {
      id: 'value',
      name: 'Value',
      render: ({ value, index, row: { _original } }) => (
        <div
          css={{ cursor: 'pointer' }}
          onClick={() => onSelectTrait(_original)}
        >
          <span
            css={{
              background: `${_original.others ? colorOthers : colors[index]}`,
              borderRadius: 5,
              display: 'inline-block',
              height: 10,
              marginRight: 5,
              width: 10
            }}
          />
          {value}
        </div>
      ),
      accessor: row => row.value
    },
    {
      id: 'occurrence',
      name: `${active ? 'Active' : 'Total'} ${
        scope === 'user' ? 'users' : 'accounts'
      }`,
      render: ({ value }) =>
        `${value.toLocaleString('en')} (${percentage(value / total)})`,
      accessor: row => row.occurrence
    }
  ];

  return (
    <Table
      columns={columns}
      data={data.filter(row => row.occurrence)}
      pageSize={10}
      showPagination={false}
    />
  );
};
