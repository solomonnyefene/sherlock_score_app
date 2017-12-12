import React from 'react';
import { CELLS } from '../cells';
import { noop } from 'underscore';

const Cell = ({ column, cellData }) => {
  const columnType = column.type || 'normal';
  const columnWidth = column.width || 200;
  const Cell = CELLS[columnType];

  return (
    <td style={{ width: columnWidth }}>
      <Cell cellData={cellData} />
    </td>
  );
}

const Row = ({ columns, rowData, rowIndex, onRowClick=noop }) => (
  <tr onClick={() => onRowClick(rowIndex)}>
    {columns.map((column, index) => (
      <Cell key={index} column={column} cellData={rowData[index]} />
    ))}
  </tr>
);

export default Row;
