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
    onRowClick: PropTypes.func,
    fixedColumn: PropTypes.bool,
    tableWidth: PropTypes.number
  };

  static defaultProps = {
    columns: [],
    data: [],
    onRowClick: noop,
    fixedColumn: false,
    tableWidth: null
  };

  render() {
    const { columns, data, tableWidth, fixedColumn } = this.props;
    const tableClasses = classNames({ fixedColumn });

    return (
      <AutoSizer disableHeight>
        {({ width }) => (
          <div className={tableClasses} style={{ width: tableWidth || width }}>
            <table style={{ width: tableWidth || width }}>
              <thead>
                <HeaderRow columns={columns} />
              </thead>

              <tbody>
                {columns.map((column, index) => (
                  <Row key={index} columns={columns} rowData={data[index]} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AutoSizer>
    );
  }
};
