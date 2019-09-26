import React from 'react';
import classNames from 'classnames';
import { noop } from 'underscore';
import MaterialIcon from 'material-icons-react';

import styles from './header_row.module.scss';

const ARROWS = {
  ASC: 'arrow_drop_up',
  DESC: 'arrow_drop_down'
};

const Cell = ({
  column,
  name,
  index,
  onSort,
  sortBy,
  sortDirection,
  sortable
}) => {
  const columnWidth = column.width || 200;
  const tdClasses = classNames(styles.cell, {
    [styles.sortable]: sortable
  });

  return (
    <td
      style={{ width: columnWidth, maxWidth: columnWidth }}
      onClick={() => onSort(index)}
      className={tdClasses}
      title={name}
    >
      {column.id === sortBy && (
        <MaterialIcon icon={ARROWS[sortDirection]} size={24} />
      )}
      {name}
    </td>
  );
};

const HeaderRow = ({
  columns,
  onSort = noop,
  sortBy = null,
  sortDirection = null,
  sortable
}) => (
  <tr>
    {columns.map((column, index) => (
      <Cell
        key={index}
        index={index}
        onSort={onSort}
        column={column}
        name={column.name}
        sortBy={sortBy}
        sortDirection={sortDirection}
        sortable={sortable}
      />
    ))}
  </tr>
);

export default HeaderRow;
