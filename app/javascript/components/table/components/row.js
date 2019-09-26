import React from 'react';
import { CELLS } from '../cells';
import { noop } from 'underscore';

const Cell = ({ column, cellData, rowData }) => {
  const columnType = column.type || 'normal';
  const columnWidth = column.width || 200;

  const Cell = CELLS[columnType];
  const renderedCellData = column.render && column.render(rowData);

  const loading =
    (column.loading && column.loading(rowData)) ||
    (column.render && !renderedCellData);

  return (
    <td style={{ width: columnWidth, maxWidth: columnWidth }}>
      {loading ? (
        <CELLS.blank />
      ) : (
        <Cell
          cellData={column.render ? renderedCellData : cellData}
          rowData={rowData}
        />
      )}
    </td>
  );
};

const Row = ({ columns, rowData, rowIndex, onRowClick = noop }) => (
  <tr onClick={() => onRowClick(rowIndex)}>
    {columns.map((column, index) => (
      <Cell
        key={index}
        index={index}
        column={column}
        cellData={rowData[index]}
        rowData={rowData}
      />
    ))}
  </tr>
);

export default Row;
export { Cell };
