import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styles from './index.scss';
import { Table, AutoSizer, Column } from 'react-virtualized';
import { noop } from 'underscore';

import MaterialIcon from 'material-icons-react';
import Donut from 'components/donut';

import { CELLS } from './cells';
const ROW_HEIGHT = 70;
const ROW_HEADER_HEIGHT = 38;

export default class TableComponent extends Component {
  static propTypes = {
    columns: PropTypes.array,
    data: PropTypes.array,
    onRowClick: PropTypes.func
  };

  static defaultProps = {
    columns: [],
    data: [],
    onRowClick: noop
  };

  render() {
    const { columns, data } = this.props;
    const columnCount = columns.reduce((sum, column) => {
      return sum + (column.size || 1);
    }, 0);
    const TABLE_HEIGHT = data.length * ROW_HEIGHT + ROW_HEADER_HEIGHT;

    return (
      <AutoSizer disableHeight>
        {({ width }) => (
          <Table
            width={width - 2}
            height={TABLE_HEIGHT}
            headerHeight={ROW_HEADER_HEIGHT}
            onRowClick={noop}
            rowHeight={ROW_HEIGHT}
            rowCount={data.length}
            rowGetter={({ index }) => data[index]}
          >
            {columns.map((column, index) => (
              <Column
                key={index}
                label={column.name}
                dataKey={index}
                width={(width - 2) * ((column.size || 1) / columnCount)}
                cellRenderer={CELLS[column.type]}
              />
            ))}
          </Table>
        )}
      </AutoSizer>
    );
  }
};
