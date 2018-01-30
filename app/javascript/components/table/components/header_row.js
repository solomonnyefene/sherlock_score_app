import React from 'react';
import classNames from 'classnames';
import { noop } from 'underscore';
import MaterialIcon from 'material-icons-react'

import styles from './header_row.scss';

const ARROWS = {
  ASC: 'arrow_drop_up',
  DESC: 'arrow_drop_down'
}

const Cell = ({ column, name, index, onSort, sortIndex, sortDirection }) => {
  const columnWidth = column.width || 200;

  console.log(sortDirection, ARROWS[sortDirection]);

  return (
    <td
      style={{ width: columnWidth, maxWidth: columnWidth }}
      onClick={() => onSort(index)}
      className={styles.cell}
    >
      {name}
      {index===sortIndex && (
        <MaterialIcon icon={ARROWS[sortDirection]} size={24} />
      )}
    </td>
  );
}

const HeaderRow = ({ columns, onSort=noop, sortIndex=null, sortDirection=null }) => (
  <tr>
    {columns.map((column, index) => (
      <Cell
        key={index}
        index={index}
        onSort={onSort}
        column={column}
        name={column.name}
        sortIndex={sortIndex}
        sortDirection={sortDirection}
      />
    ))}
  </tr>
)

export default HeaderRow;
