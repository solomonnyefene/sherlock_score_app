import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styles from './simple.scss';
import classNames from 'classnames';

import { AutoSizer } from 'react-virtualized';
import { noop } from 'underscore';

import HeaderRow from './components/header_row.js';
import Row from './components/row.js';

export default class Table extends Component {
  static propTypes = {
    columns: PropTypes.array,
    data: PropTypes.array,
    rowIndex: PropTypes.number,
    onSort: PropTypes.func,
    onRowClick: PropTypes.func,
    fixedColumn: PropTypes.bool,
    tableWidth: PropTypes.number
  };

  static defaultProps = {
    columns: [],
    data: [],
    rowIndex: null,
    onSort: noop,
    onRowClick: noop,
    fixedColumn: false,
    tableWidth: null
  };

  _containerWidth (width) {
    const { tableWidth } = this.props;
    return tableWidth || width-2;
  }

  _tableWidth (width) {
    const { columns, fixedColumn } = this.props;
    if (!fixedColumn) {
      return '100%';
    }

    let tableWidth = columns.slice(1).reduce((sum, column) => {
      return sum + (column.width || 200) + 50;
    }, 0);

    return tableWidth;
  }

  _firstColumnWidth () {
    const { columns, fixedColumn } = this.props;
    if (!fixedColumn) {
      return 0;
    }

    return (columns[0].width || 200) + 50;
  }

  render() {
    const { columns, data, fixedColumn, onSort=noop, sortIndex=null, sortDirection=null, rowIndex, onRowClick } = this.props;
    const tableClasses = classNames(styles.table, {
      [styles.fixedColumn]: fixedColumn
    });

    return (
      <AutoSizer disableHeight>
        {({ width }) => (
          <div className={tableClasses} style={{ width: this._containerWidth(width) }}>
            <div className={styles.scroller} style={{ marginLeft: this._firstColumnWidth() }}>
              <div className={styles.shadow} style={{ width: this._firstColumnWidth() }}></div>

              <table style={{ width: this._tableWidth(width) }}>
                <thead>
                  <HeaderRow columns={columns} onSort={onSort} sortIndex={sortIndex} sortDirection={sortDirection} />
                </thead>
                <tbody>
                  {data.map((column, index) => (
                    <Row key={index} columns={columns} rowData={column} rowIndex={index} onRowClick={onRowClick} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </AutoSizer>
    );
  }
};
