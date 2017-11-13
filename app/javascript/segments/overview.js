import React, { Component } from 'react';
import { pieData } from 'components/donut';
import MaterialIcon from 'material-icons-react';
import styles from './overview.scss';
import { Table, AutoSizer, Column } from 'react-virtualized';

import Heading from 'components/layout/heading';
import Donut from 'components/donut.js';


const SEGMENTS = [
  [ 'Highly engaged', 88, 22, 44 ],
  [ 'Engaged', 77, 22, 44 ],
  [ 'Passive', 55, 22, 44 ],
  [ 'Unengaged', 40, 22, 44 ],
  [ 'In danger', 18, 22, 44 ],
]

const ROW_HEIGHT = 70;
const ROW_HEADER_HEIGHT = 38;
const TABLE_HEIGHT = SEGMENTS.length * ROW_HEIGHT + ROW_HEADER_HEIGHT;

/**
 * @NOTE 16px are subtracted from the calculated width to account for
 * padding in .tableCell and .tableHeader
 * @TODO Move width calculation to a function.
 */
class Overview extends Component {
  constructor(props) {
    super(props)

    this.onSort = this.onSort.bind(this)

    this.state = {
      data: SEGMENTS,
      sortBy: 1, // Default to avg score
      sortOrder: 'DESC' // Default to desc
    }
  }
  componentWillUpdate(nextProps, nextState) {
    const {
      sortBy: prevSortBy,
      sortDirection: prevSortDirection
    } = this.state

    // Only resort if needed.
    if (
      nextState.sortBy !== prevSortBy ||
      nextState.sortDirection !== prevSortDirection
    ) {
      let { data, sortBy, sortDirection } = nextState

      data = data.sort((a, b) => {
        // Column 0 is the name aka a string.
        if (sortBy === 0)
          return a[sortBy] > b[sortBy]

        return a[sortBy] - b[sortBy]
      })

      if (sortDirection === 'DESC') {
        data = data.reverse()
      }

      this.setState({
        data
      })
    }
  }
  onSort({ sortBy, sortDirection }) {
    const {
      sortBy: prevSortBy,
      sortDirection: prevSortDirection
    } = this.state

    // Change the sort order if they're clicking
    // on the current sortBy column.
    if (prevSortBy === sortBy) {
      this.setState(prevState => ({
        sortDirection: prevSortDirection === 'ASC' ? 'DESC' : 'ASC' // @TODO Use react-virtualized constants
      }))

      return
    }

    this.setState(prevState => ({
      sortBy,
      sortDirection: 'DESC' // Default to desc
    }))
  }
  render() {
    const {
      data,
      sortBy,
      sortDirection
    } = this.state
    return (
      <div>
        <Heading>Segments</Heading>
        <div className={ styles.content }>
          <div className={ styles.segments }>
            <AutoSizer disableHeight>
              {({ width }) => (
                <Table
                  width={width}
                  height={TABLE_HEIGHT}
                  headerHeight={ROW_HEADER_HEIGHT}
                  onRowClick={() => { window.location = '/segments/SEGMENT_ID' }}
                  sort={this.onSort}
                  sortBy={sortBy}
                  sortDirection={sortDirection}
                  rowHeight={ROW_HEIGHT}
                  rowCount={SEGMENTS.length}
                  rowGetter={({ index }) => data[index]}>
                  <Column
                    label='Name'
                    dataKey={0}
                    width={width * .4} />
                  <Column
                    width={width * .2}
                    label='Avg Score'
                    dataKey={1}
                    cellRenderer={({ cellData, rowData }) => [
                        <span>{ cellData }</span>,
                        <Donut className={styles.donut} percent={rowData[1]} radius={12} strokeWidth={6} showNum={false} />
                    ]} />
                  <Column
                    width={width * .2}
                    label='Active Users'
                    dataKey={2}
                    cellRenderer={({ cellData, rowData }) => {
                      const percentage = Math.floor((rowData[2] / rowData[3]) * 100)
                      return (
                        <span>{ cellData } ({ percentage }%)</span>
                      )
                    }} />
                  <Column
                    width={width * .2}
                    label='Total Users'
                    dataKey={3} />
                  <Column
                    className={ styles.arrow }
                    cellRenderer={() => <MaterialIcon color="#DCDCDC" icon="keyboard_arrow_right" size={48} />}
                    />
                </Table>
              )}
            </AutoSizer>
          </div>
        </div>
      </div>
    )
  }
}

export default Overview
