import React from 'react';

const HeaderRow = ({ columns }) => (
  <tr>
    {columns.map((column, index) => (
      <td key={index}>{ column.name }</td>
    ))}
  </tr>
)

export default HeaderRow;
