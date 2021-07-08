import React from 'react';
import Table from 'components/new_table';
import { colors, colorOthers } from 'features/segmentation/components/graph';
import { percentage } from 'util/format';
import ReactTooltip from 'react-tooltip';
import { v4 as uuid } from 'uuid';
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
      render: ({ value, index, row: { _original } }) => {
        const uniqueId = uuid();
        return (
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
                marginBottom: 3,
                width: 10,
              }}
            />

            <span
              data-tip
              data-for={`tooltip-${uniqueId}`}
              // data-event-off="mouseleave"
              css={{
                display: 'inline-block',
                textOverflow: 'ellipsis',
              }}
              className={styles.overflowed_span}
            >
              {value}
            </span>
            <ReactTooltip
              id={`tooltip-${uniqueId}`}
              place="top"
              effect="solid"
              data-event-off="mouseleave"
            >
              {value}
            </ReactTooltip>
          </div>
        );
      },
      accessor: (row) => row.value,
    },
    {
      id: 'occurrence',
      name: `${active ? 'Active' : 'Total'} ${
        scope === 'user' ? 'users' : 'accounts'
      }`,
      render: ({ value }) =>
        `${value.toLocaleString('en')} (${percentage(value / total)})`,
      accessor: (row) => row.occurrence,
    },
  ];

  return (
    <Table
      columns={columns}
      data={data.filter((row) => row.occurrence)}
      pageSize={10}
      showPagination={false}
    />
  );
};
