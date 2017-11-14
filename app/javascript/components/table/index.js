import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styles from './index.scss';
import { Table, AutoSizer, Column } from 'react-virtualized';
import { noop } from 'underscore';

import MaterialIcon from 'material-icons-react';
import Donut from 'components/donut';

import { CELLS } from './cells';


const COLUMNS = [
  {
    name: 'Event',
    type: 'bold',
    size: 2
  },
  {
    name: 'Weight'
  },
  {
    name: 'Total Events'
  },
  {
    name: '% of Total Score',
    type: 'percent'
  }
]

const SEGMENTS = [
  [ 'Ran report', 88, 45, 80 ],
  [ 'Saved report', 77, 22, 44 ],
  [ 'Invited teammate', 55, 22, 21 ],
  [ 'Exported report', 40, 22, 44 ],
  [ 'Created campaign', 18, 22, 44 ]
];

const ROW_HEIGHT = 70;
const ROW_HEADER_HEIGHT = 38;
const TABLE_HEIGHT = SEGMENTS.length * ROW_HEIGHT + ROW_HEADER_HEIGHT;

export default class TableComponent extends Component {
  render() {
    const columnCount = COLUMNS.reduce((sum, column) => {
      return sum + (column.size || 1);
    }, 0);
    console.log(columnCount);

    return (
      <AutoSizer disableHeight>
        {({ width }) => (
          <Table
            width={width}
            height={TABLE_HEIGHT}
            headerHeight={ROW_HEADER_HEIGHT}
            onRowClick={noop}
            rowHeight={ROW_HEIGHT}
            rowCount={SEGMENTS.length}
            rowGetter={({ index }) => SEGMENTS[index]}
          >
            {COLUMNS.map((column, index) => (
              <Column
                key={index}
                label={column.name}
                dataKey={index}
                width={width * ((column.size || 1) / columnCount)}
                cellRenderer={CELLS[column.type]}
                className={ styles.test }
              />
            ))}
          </Table>
        )}
      </AutoSizer>
    );
  }
};
