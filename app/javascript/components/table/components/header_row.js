import React from 'react';

const Cell = ({ column, name }) => {
  const columnWidth = column.width || 200;

  return (
    <td style={{ width: columnWidth }}>
      {name}
    </td>
  );
}

const HeaderRow = ({ columns }) => (
  <tr>
    {columns.map((column, index) => (
      <Cell key={index} column={column} name={column.name} />
    ))}
  </tr>
)

export default HeaderRow;
