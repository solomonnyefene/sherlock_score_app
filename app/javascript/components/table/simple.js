import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styles from './simple.module.scss';
import classNames from 'classnames';

import { AutoSizer } from 'react-virtualized';
import { noop } from 'underscore';

import LoadingTable from 'components/loading_table';
import HeaderRow from './components/header_row.js';
import Row from './components/row.js';

export default class Table extends Component {
  state = {
    sortBy: null,
    sortDirection: null
  };

  static propTypes = {
    emptyMessage: PropTypes.any,
    loading: PropTypes.bool,
    loaderRowCount: PropTypes.number,
    loaderColumns: PropTypes.array,
    columns: PropTypes.array,
    data: PropTypes.array,
    rowIndex: PropTypes.number,
    onSort: PropTypes.func,
    onRowClick: PropTypes.func,
    fixedColumn: PropTypes.bool,
    tableWidth: PropTypes.number,
    sortable: PropTypes.bool
  };

  static defaultProps = {
    loaderRowCount: 20,
    columns: [],
    data: [],
    rowIndex: null,
    onSort: noop,
    onRowClick: noop,
    fixedColumn: false,
    tableWidth: null,
    sortable: true
  };

  componentDidMount() {
    const { initialSortBy = null, initialSortDirection = null } = this.props;

    this.setState({
      sortBy: initialSortBy,
      sortDirection: initialSortDirection
    });
  }

  _containerWidth(width) {
    const { tableWidth } = this.props;

    return tableWidth || width;
  }

  _tableWidth(width) {
    const { columns, fixedColumn } = this.props;
    if (!fixedColumn) {
      return '100%';
    }

    let tableWidth = columns.slice(1).reduce((sum, column) => {
      return sum + (column.width || 200) + 50;
    }, 0);

    return tableWidth;
  }

  _firstColumnWidth() {
    const { columns, fixedColumn } = this.props;
    if (!fixedColumn) {
      return 0;
    }

    return (columns[0].width || 200) + 50;
  }

  _onSort(index) {
    const { columns, onSort = noop, sortable } = this.props;
    const { sortBy, sortDirection } = this.state;

    if (!sortable) {
      return;
    }

    const newSortBy = columns[index].id;
    const newSortDirection =
      sortBy === newSortBy && sortDirection === 'DESC' ? 'ASC' : 'DESC';

    this.setState({
      sortBy: newSortBy,
      sortDirection: newSortDirection
    });

    onSort({
      sortBy: newSortBy,
      sortDirection: newSortDirection
    });
  }

  render() {
    const {
      loaderRowCount,
      loaderColumns,
      columns,
      data,
      fixedColumn,
      onSort = noop,
      sortable,
      rowIndex,
      onRowClick,
      loading,
      emptyMessage
    } = this.props;
    const { sortBy, sortDirection } = this.state;
    const tableClasses = classNames(styles.table, {
      [styles.fixedColumn]: fixedColumn
    });
    if (loading) {
      return (
        <LoadingTable
          rows={loaderRowCount}
          columns={loaderColumns || columns}
          fixedColumn={fixedColumn}
        />
      );
    }

    return (
      <div>
        <AutoSizer disableHeight>
          {({ width }) => (
            <div
              className={tableClasses}
              style={{ width: this._containerWidth(width) }}
            >
              <div
                className={styles.scroller}
                style={{ marginLeft: this._firstColumnWidth() }}
              >
                <div
                  className={styles.shadow}
                  style={{ width: this._firstColumnWidth() }}
                />

                <table style={{ width: this._tableWidth(width) }}>
                  <thead>
                    <HeaderRow
                      onSort={index => this._onSort(index)}
                      columns={columns}
                      sortBy={sortBy}
                      sortDirection={sortDirection}
                      sortable={sortable}
                    />
                  </thead>
                  <tbody>
                    {!!data.length &&
                      data.map((column, index) => (
                        <Row
                          key={index}
                          columns={columns}
                          rowData={column}
                          rowIndex={index}
                          onRowClick={onRowClick}
                        />
                      ))}
                  </tbody>
                </table>

                {!data.length && (
                  <div className={styles.emptyMessage}>{emptyMessage}</div>
                )}
              </div>
            </div>
          )}
        </AutoSizer>
      </div>
    );
  }
}
