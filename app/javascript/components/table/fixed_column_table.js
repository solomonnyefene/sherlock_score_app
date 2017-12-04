import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styles from './fixed_column_table.scss';
import { Link } from 'react-router-dom';
import classNames from 'classnames';
import { AutoSizer, ColumnSizer, ScrollSync, Grid } from 'react-virtualized';
import 'react-virtualized/styles.css';
import { noop } from 'underscore';

import Donut from 'components/donut';
import MaterialIcon from 'material-icons-react';
import Avatar from 'components/avatar';

import { CELLS } from './cells';

const TABLE_HEIGHT = 500;
const ROW_HEIGHT = 80;
const ROW_HEADER_HEIGHT = 38;
const OVERSCAN_COL_COUNT = 5;
const OVERSCAN_ROW_COUNT = 10;

export default class FixedColumn extends Component {
  static propTypes = {
    data: PropTypes.array,
    columns: PropTypes.array,
    onRowClick: PropTypes.func
  };

  static defaultProps = {
    data: [],
    columns: [],
    onRowClick: noop
  };

  renderHeaderCell = ({ columnIndex, key, rowIndex, style: defaultStyle }) => {
    const { columns } = this.props;
    defaultStyle['height'] -= 2;

    return (
      <div className={ styles.tableHeader } key={key} style={ defaultStyle }>
        <div className={ styles.label }>{ columns[columnIndex].name }</div>
      </div>
    )
  }


  renderCell = ({columnIndex, key, rowIndex, style: defaultStyle }) => {
    const { data, columns } = this.props;
    const columnType = columns[columnIndex].type || 'normal';
    const Cell = CELLS[columnType];

    let cellData = data[rowIndex].columns[columnIndex - 1] || '0';

    if (columnIndex === 0){
      cellData = data[rowIndex].identity;
    }

    return (
      <div className={ styles.tableCell } key={ key } style={ defaultStyle }>
        <Cell cellData={ cellData } />
      </div>
    )
  }

  calculateColumnWidth({ index }) {
    if ( index === 0 ) {
      return 300
    }

    return 200;
  }

  render() {
    const { data, columns } = this.props;
    const columnCount = columns.length;
    const rowCount = data.length;

    return (
      <div className={styles.container}>
        <ScrollSync>
          {({
            clientHeight,
            clientWidth,
            onScroll,
            scrollHeight,
            scrollLeft,
            scrollTop,
            scrollWidth,
          }) => {
            const x = scrollLeft / (scrollWidth - clientWidth);
            const y = scrollTop / (scrollHeight - clientHeight);

            return (
              <div className={styles.masterGrid}>
                <div
                  className={ classNames(styles.leftGrid, styles.topGrid) }
                >
                  <Grid
                    cellRenderer={this.renderHeaderCell}
                    className={styles.HeaderGrid}
                    width={500}
                    height={ROW_HEADER_HEIGHT}
                    rowHeight={ROW_HEADER_HEIGHT}
                    columnWidth={this.calculateColumnWidth}
                    rowCount={1}
                    columnCount={2}
                  />
                  <Grid
                    overscanColumnCount={OVERSCAN_COL_COUNT}
                    overscanRowCount={OVERSCAN_ROW_COUNT}
                    cellRenderer={this.renderCell}
                    columnWidth={this.calculateColumnWidth}
                    columnCount={2}
                    className={styles.gridComponent}
                    height={TABLE_HEIGHT}
                    rowHeight={ROW_HEIGHT}
                    rowCount={rowCount}
                    scrollTop={scrollTop}
                    onScroll={onScroll}
                    width={500}
                  />
                </div>
                <div className={styles.rightGrid}>
                  <AutoSizer disableHeight>
                    {( {width }) => (
                      <div>
                        <div
                          style={{
                            height: ROW_HEADER_HEIGHT,
                            width,
                          }}>
                          <ColumnSizer
                            columnMinWidth={200}
                            columnCount={columnCount}
                            width={width}>
                            {({ adjustedWidth, columnWidth, registerChild }) => (
                            <Grid
                              className={styles.headerGrid}
                              columnWidth={({ index }) => {
                                if (index === 0) {
                                  return 300
                                } else if (index === 1) {
                                  return 200
                                }

                                return columnWidth
                              }}
                              columnCount={columnCount}
                              height={ROW_HEADER_HEIGHT}
                              overscanColumnCount={OVERSCAN_COL_COUNT}
                              cellRenderer={this.renderHeaderCell}
                              rowHeight={ROW_HEADER_HEIGHT}
                              rowCount={1}
                              scrollLeft={scrollLeft}
                              width={adjustedWidth} />
                            )}
                            </ColumnSizer>
                        </div>
                        <div
                          style={{
                            TABLE_HEIGHT,
                            width
                          }}>
                          <ColumnSizer
                            columnMinWidth={200}
                            columnCount={columnCount}
                            width={width}>
                            {({ adjustedWidth, columnWidth, registerChild }) => (
                            <Grid
                              ref={ registerChild }
                              className={styles.bodyGrid}
                              columnWidth={({ index }) => {
                                if (index === 0) {
                                  return 300
                                } else if (index === 1) {
                                  return 200
                                }

                                return columnWidth
                              }}
                              columnCount={columnCount}
                              height={TABLE_HEIGHT}
                              scrollTop={scrollTop}
                              onScroll={onScroll}
                              overscanColumnCount={OVERSCAN_COL_COUNT}
                              overscanRowCount={OVERSCAN_ROW_COUNT}
                              cellRenderer={ this.renderCell }
                              rowHeight={ROW_HEIGHT}
                              rowCount={rowCount}
                              width={adjustedWidth} />
                            )}
                          </ColumnSizer>
                        </div>
                      </div>
                    )}
                  </AutoSizer>
                </div>
              </div>
            );
          }}
        </ScrollSync>
      </div>
    )
  }
}
