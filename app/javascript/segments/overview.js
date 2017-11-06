import React, { Component } from 'react';
import { pieData } from 'components/donut';
import { PieChart, Pie } from 'recharts';
import MaterialIcon from 'material-icons-react';
import styles from './overview.scss';
import { Grid, AutoSizer } from 'react-virtualized';
import 'react-virtualized/styles.css';

import Heading from 'components/layout/heading';

import Donut from 'components/donut.js';

const GRID_HEADERS = [
  'Segment',
  'Avg Score',
  'Active Users',
  'Total Users'
]

const SEGMENTS = [
  [ 'Highly engaged', 88, 22, 44 ],
  [ 'Engaged', 77, 22, 44 ],
  [ 'Passive', 55, 22, 44 ],
  [ 'Unengaged', 40, 22, 44 ],
  [ 'In danger', 18, 22, 44 ],
]

const ROW_HEIGHT = 80;
const ROW_HEADER_HEIGHT = 38;
const TABLE_HEIGHT = SEGMENTS.length * ROW_HEIGHT;

/**
 * @NOTE 16px are subtracted from the calculated width to account for
 * padding in .tableCell and .tableHeader
 * @TODO Move width calculation to a function.
 */
class Overview extends Component {
  constructor(props) {
    super(props)

    this.onSort = this.onSort.bind(this)
    this.renderHeader = this.renderHeader.bind(this)
    this.renderCell = this.renderCell.bind(this)

    this.state = {
      data: SEGMENTS,
      sortBy: 1, // Default to avg score
      sortOrder: 'desc' // Default to desc
    }
  }
  componentWillUpdate(nextProps, nextState) {
    const {
      sortBy: prevSortBy,
      sortOrder: prevSortOrder
    } = this.state

    // Only resort if needed.
    if (
      nextState.sortBy !== prevSortBy ||
      nextState.sortOrder !== prevSortOrder
    ) {
      let { data, sortBy, sortOrder } = nextState

      data = data.sort((a, b) => {
        // Column 0 is the name aka a string.
        if (sortBy === 0)
          return a[sortBy] > b[sortBy]

        return a[sortBy] - b[sortBy]
      })

      if (sortOrder === 'desc') {
        data = data.reverse()
      }

      this.setState({
        data
      })
    }
  }
  onSort(columnIndex) {
    const {
      sortBy: prevSortBy,
      sortOrder: prevSortOrder
    } = this.state

    // Change the sort order if they're clicking
    // on the current sortBy column.
    if (prevSortBy === columnIndex) {
      this.setState(prevState => ({
        sortOrder: prevSortOrder === 'asc' ? 'desc' : 'asc'
      }))

      return
    }

    this.setState(prevState => ({
      sortBy: columnIndex,
      sortOrder: 'desc' // Default to desc
    }))
  }
  renderCell({ columnIndex, rowIndex, key, style: defaultStyle }) {
      let sidekick // Piechart or Percentage

      // Add a pie chart for score.
      if (columnIndex === 1) {
        const avgScore = SEGMENTS[rowIndex][1]
        sidekick = (
          <Donut className={styles.donut} percent={SEGMENTS[rowIndex][1]} radius={12} strokeWidth={6} showNum={false} />
        )
      }

      // Add a percentage for active users
      if (columnIndex === 2) {
        const activeUsers = SEGMENTS[rowIndex][2]
        const totalUsers = SEGMENTS[rowIndex][3]
        const percentage = Math.floor((activeUsers / totalUsers) * 100)
        sidekick = ` (${ percentage }%)`
      }

      return (
        <div className={ styles.tableCell } key={key} style={defaultStyle}>
          { SEGMENTS[rowIndex][columnIndex] }
          { sidekick }
        </div>
      )
  }
  renderHeader({ columnIndex, rowIndex, key, style: defaultStyle }) {
    // Figure out who has the icon and what direction it should be going.
    let icon
    if (columnIndex === this.state.sortBy) {
      const direction = this.state.sortOrder === 'asc' ? 'arrow_drop_up' : 'arrow_drop_down'
      icon = <MaterialIcon icon={direction} />
    }
    defaultStyle['height'] -= 2;

    return (
      <div
        onClick={ () => this.onSort(columnIndex) }
        className={ styles.tableHeader } key={key} style={defaultStyle}
      >
        <div className={ styles.label }>{ GRID_HEADERS[columnIndex] }</div>
        { icon }
      </div>
    )
  }
  render() {
    return (
      <div>
        <Heading>Segments</Heading>
        <div className={ styles.content }>
          <div className={ styles.segments }>
            <AutoSizer disableHeight>
              {({ width }) => (
                <div>
                  <Grid
                    cellRenderer={this.renderHeader}
                    columnCount={4}
                    columnWidth={({ index }) => {
                      if (index === 0) {
                        return (width * .4) - 2;
                      }

                      return (width * .2);
                    }}
                    height={ROW_HEADER_HEIGHT}
                    rowCount={1}
                    rowHeight={ROW_HEADER_HEIGHT}
                    width={width}
                  />
                  <Grid
                    cellRenderer={this.renderCell}
                    columnCount={4}
                    columnWidth={({ index }) => {
                      if (index === 0) {
                        return (width * .4) - 2;
                      }

                      return (width * .2);
                    }}
                    height={TABLE_HEIGHT}
                    rowCount={SEGMENTS.length}
                    rowHeight={ROW_HEIGHT}
                    width={width}
                  />
                </div>
              )}
            </AutoSizer>
          </div>
        </div>
      </div>
    )
  }
}

export default Overview
