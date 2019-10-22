import React from 'react';
import Table from 'components/new_table';
import { colors, colorOthers } from 'features/segmentation/components/graph';
import { percentage } from 'util/format';
import styles from './table.module.scss';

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
        <div onClick={() => onSelectTrait(_original)}>
          <span
            style={{
              background: `${_original.others ? colorOthers : colors[index]}`
            }}
            className={styles.badge}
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
      render: ({ value }) => `${value.toLocaleString('en')} (${percentage(value / total)})`,
      accessor: row => row.occurrence
    }
  ];

  return (
    <Table
      data={data.filter(row => row.occurrence)}
      columns={columns}
      showPagination={false}
      pageSize={10}
    />
  );
};
