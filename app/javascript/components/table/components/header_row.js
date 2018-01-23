import React from 'react';
import { noop } from 'underscore';

const Cell = ({ column, name, index, onSort }) => {
  const columnWidth = column.width || 200;

  return (
    <td style={{ width: columnWidth, maxWidth: columnWidth }} onClick={() => onSort(index)}>
      {name}
    </td>
  );
}

const HeaderRow = ({ columns, onSort=noop }) => (
  <tr>
    {columns.map((column, index) => (
      <Cell key={index} index={index} onSort={onSort} column={column} name={column.name} />
    ))}
  </tr>
)

export default HeaderRow;
