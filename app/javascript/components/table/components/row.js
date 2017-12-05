import React from 'react';
import { CELLS } from '../cells';

const Cell = ({ column, cellData }) => {
  const columnType = column.type || 'normal';
  const Cell = CELLS[columnType];

  return (
    <td>
      <Cell cellData={cellData} />
    </td>
  );
}

const Row = ({ columns, rowData }) => (
  <tr>
    {columns.map((column, index) => (
      <Cell key={index} column={column} cellData={rowData[index]} />
    ))}
  </tr>
);

export default Row;
