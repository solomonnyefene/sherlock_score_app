import classNames from 'classnames';
import { noop, result } from 'underscore';
import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { findDOMNode } from 'react-dom';
import Icon, { SORT, SORT_DESCENDING, SORT_ASCENDING } from './icon';

import styles from './km_table.scss';

class Table extends Component {
  static defaultProps = {
    fixedFirstCol: false,
    hideHeader: false,
    sortable: false,
    onSort: noop,
    rowClicked: noop,
    rowClass: noop,
    borderless: false
  };

  static propTypes = {
    rows: PropTypes.array.isRequired,
    columnDescriptors: PropTypes.array.isRequired,

    // Row expansion props, used in Event Manager
    isRowExpanded: PropTypes.func,
    renderExpandedCell: PropTypes.func,
    allowExpandableRows: PropTypes.bool,

    // Sort properties
    sortable: PropTypes.bool,
    sortReversed: PropTypes.bool,
    onSort: PropTypes.func,

    // Misc
    fixedFirstCol: PropTypes.bool,
    hideHeader: PropTypes.bool,
    rowClicked: PropTypes.func,
    rowClass: PropTypes.func,
    borderless: PropTypes.bool
  };

  _isSortable () {
    return !!this.props.sortable;
  }

  _columnHeaderClicked (column) {
    if (!this._isSortable() || column.hideSort) {
      return;
    }

    this.sortByColumn(column);
  }

  sortByColumn (column) {
    const { onSort, sortReversed } = this.props;
    let reversed = column.defaultReverseSorting || false;

    if (this._isCurrentColumn(column)) {
      reversed = !sortReversed;
    }

    onSort(column, reversed);
  }

  _isCurrentColumn (column) {
    const { sortColumn } = this.props;

    if (!column || !sortColumn) {
      return false;
    }

    if (column === sortColumn) {
      return true;
    }

    if (column.field && sortColumn.field) {
      return column.field === sortColumn.field;
    }
  }

  _renderColumnGroup (column, index) {
    return (
      <col
        key={index}
        className={classNames(`column-${column.field}`, column.className)}
      />
    );
  }

  _renderSubheading (subheading) {
    return (
      <div className={styles.subheading}>
        {subheading}
      </div>
    );
  }

  _renderColumnHeader (column, index) {
    const { className, extra, field, hideSort, label, subheading } = column;
    const sortable = this._isSortable() && !hideSort;
    const classes = classNames(styles.th, `column-${field}`, className, {
      [styles.tableSortable]: sortable,
      [styles.cellSorted]: this._isCurrentColumn(column)
    });

    return (
      <th
        className={classes}
        key={`column-header-${index}`}
        ref={el => this[`columnHeader-${field}`] = el}
        onClick={() => this._columnHeaderClicked(column)}
        data-column-index={index}
      >
        {sortable && (
          <span className={styles.tableSortIcon}>
            {this._renderSortIcon(column)}
          </span>
        )}
        {label}
        {subheading && this._renderSubheading(subheading)}
        {extra}
      </th>
    );
  }

  _renderSortIcon (column) {
    const { sortReversed } = this.props;

    if (this._isCurrentColumn(column)) {
      return <Icon icon={sortReversed ? SORT_DESCENDING : SORT_ASCENDING} />;
    }

    return <Icon icon={SORT} />;
  }

  _renderBody () {
    const { allowExpandableRows, rows } = this.props;

    return rows.map((row, index) => (
      allowExpandableRows ? this._renderExpandableRow(row, index) : this._renderRow(row, index)
    ));
  }

  _renderRow (row, rowIndex) {
    const { columnDescriptors, hideHeader, rowClass, rowClicked, rows } = this.props;

    const cells = columnDescriptors.map((column, colIndex) => (
      this._renderCell(column, row, rowIndex, colIndex)
    ));

    const classes = classNames(styles.tr, rowClass(row, rowIndex), {
      [styles.firstRow]: hideHeader && !rowIndex,
      [styles.lastRow]: rowIndex === rows.length - 1
    });

    return (
      <tr
        className={classes}
        key={rowIndex}
        onClick={e => rowClicked(row, e)}
      >
        {cells}
      </tr>
    );
  }

  _renderExpandableRow (row, rowIndex) {
    const { isRowExpanded } = this.props;
    const elements = [];

    elements.push(this._renderRow(row, rowIndex));

    if (isRowExpanded(row)) {
      elements.push(this._renderExpandedRow(row, rowIndex));
    }

    return elements;
  }

  _renderExpandedRow (row, rowIndex) {
    const { columnDescriptors, renderExpandedCell } = this.props;

    return (
      <tr key={`row-expanded-${rowIndex}`}>
        <td className={styles.expandedRowCell} colSpan={columnDescriptors.length}>
          {renderExpandedCell(row, rowIndex)}
        </td>
      </tr>
    );
  }

  _renderCell (column, row, rowIndex, colIndex) {
    const { borderless } = this.props;

    const classes = classNames(styles.td, column.className, `column-${column.field}`, {
      [styles.numericValue]: column.numeric,
      [styles.tdBorderless]: borderless
    });

    const value = column.render ? column.render(row, rowIndex) : this._renderCellValue(column, row);

    return (
      <td className={classes} key={`cell-${rowIndex}-${colIndex}`}>
        {value}
      </td>
    );
  }

  _renderCellValue ({ field, formatter, getter, linker }, row) {
    let value;

    if (getter) {
      value = getter(row);
    } else {
      value = result(row, field);
    }

    const origValue = value;
    if (formatter) {
      value = formatter.call(row, value);
    }

    if (linker) {
      value = linker(row, value, origValue);
    }

    return value;
  }

  render () {
    const { columnDescriptors, fixedFirstCol, hideHeader } = this.props;

    const classes = classNames(styles.container, {
      [styles.tableFixed]: fixedFirstCol
    });

    return (
      <div className={styles.tableContainer}>
        <div className={classes}>
          <table className={styles.table}>
            <colgroup>
              {columnDescriptors.map((col, index) => this._renderColumnGroup(col, index))}
            </colgroup>
            <thead className={classNames({ 'visually-hidden': hideHeader })}>
              <tr className={styles.firstRow}>
                {columnDescriptors.map((col, index) => this._renderColumnHeader(col, index))}
              </tr>
            </thead>
            <tbody>
              {this._renderBody()}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
}

export default Table;
