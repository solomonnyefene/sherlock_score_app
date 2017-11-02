import React, { Component } from 'react'
import classNames from 'classnames'
import { AutoSizer, ColumnSizer, ScrollSync, Grid } from 'react-virtualized'
import scrollbarSize from 'utils/scrollbarSize' // Necessary?
import MaterialIcon from 'material-icons-react'
import style from './index.scss'
import 'react-virtualized/styles.css';

// Table height in pixels
const TABLE_HEIGHT = 500
const ROW_HEIGHT = 56

// Overscan values - how many rows
// or cols to render above/below/beside
// the visible grid.
const OVERSCAN_COL_COUNT = 0
const OVERSCAN_ROW_COUNT = 5

// The Header text of the people table.
// Table column === index
const GRID_HEADERS = [
  'Identity',
  'Score',
  'Ran Report',
  'Saved Report',
  'Invited Teammate',
  'Created Campaign',
  'Sent Message',
  'Another One',
  'Another Two',
  'Another Three'
]

// Just some fake data taken from the KM score page.
// The `columns` array reflects the grid order: score, ran report, saved report...
const DATA_SCHMATA = [{
  "__kmid": 18641723,
  "identity": "gsamson@kissmetrics.com",
  "columns": [838, 80, null, 80, 5, 1, 4, 20, 88, 5]
}, {
  "__kmid": 23862349,
  "identity": "gsamson@kissmetrics.com",
  "columns": [805, 80, 220, 80, 35, 1, 4, 240, 898, 5]
}, {
  "__kmid": 5340021,
  "identity": "gsamson@kissmetrics.com",
  "columns": [88, 80, 240, 80, 5, 1, 4, 20, 88, 5]
}, {
  "__kmid": 28870615,
  "identity": "gsamson@kissmetrics.com",
  "columns": [88, 80, 20, 80, 5, 1, 4, 20, 868, 53]
}, {
  "__kmid": 22204483,
  "identity": "gsamson@kissmetrics.com",
  "columns": [88, 80, 230, 80, 5, 1, 4, 20, 88, 5]
}, {
  "__kmid": 29270167,
  "identity": "gsamson@kissmetrics.com",
  "columns": [88, 80, 20, 80, 5, 1, 4, 20, 88, 5]
}, {
  "__kmid": 31116644,
  "identity": "gsamson@kissmetrics.com",
  "columns": [88, 80, 20, 80, 5, 1, 44, 20, 88, 5]
}, {
  "__kmid": 38850764,
  "identity": "gsamson@kissmetrics.com",
  "columns": [88, 80, 20, 80, 5, 1, 4, 230, 88, 5]
}, {
  "__kmid": 27556983,
  "identity": "gsamson@kissmetrics.com",
  "columns": [88, 80, 250, 80, 5, 1, 4, 20, 88, 5]
}, {
  "__kmid": 39248794,
  "identity": "gsamson@kissmetrics.com",
  "columns": [88, 80, 207, 80, 5, 1, 4, 20, 88, 5]
}]

export default class People extends Component {

  constructor(props) {
    super(props)

    this.state = {
      data: DATA_SCHMATA, // Naturally sorted list.
      sortBy: 1, // Column index - default to score
      sortOrder: 'desc', // Default to desc
    }

    this.onSort = this.onSort.bind(this)
    this.renderRightGridHeaderCell = this.renderRightGridHeaderCell.bind(this)
    this.renderHeaderCell = this.renderHeaderCell.bind(this)
    this.renderRightGridBodyCell = this.renderRightGridBodyCell.bind(this)
    this.renderLeftGridBodyCell = this.renderLeftGridBodyCell.bind(this)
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
        // Sorting by identity if the column is 0
        if (sortBy === 0) {
          return a.identity > b.identity
        }

        // Else sorting by a column which is an assumed integer.
        const column = sortBy - 1 // We offset bc columns doesn't include identity.
        return a.columns[column] - b.columns[column]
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

  /**
   * A special method used the top-right grid
   * that return null for the first two columns since
   * those two columns are handled by the left grid.
   */
  renderRightGridHeaderCell({ columnIndex, key, rowIndex, style }) {
    // Skip out on rendering the first two cols.
    if (columnIndex < 2)
      return

    return this.renderHeaderCell({ columnIndex, key, rowIndex, style })
  }

  /**
   * Returns the general cell header elements, bro.
   */
  renderHeaderCell({ columnIndex, key, rowIndex, style: defaultStyle }) {
    // Figure out who has the icon and what direction it should be going.
    let icon
    if (columnIndex === this.state.sortBy) {
      const direction = this.state.sortOrder === 'asc' ? 'arrow_drop_up' : 'arrow_drop_down'
      icon = <MaterialIcon icon={direction} />
    }

    return (
      <div onClick={() => this.onSort(columnIndex)} className={ style.tableHeader } key={key} style={ defaultStyle }>
        { GRID_HEADERS[columnIndex] } { icon }
      </div>
    )
  }

  /**
   * Returns the element for any body cell in the right
   * body grid. @NOTE References dummy data, this will need
   * to be replaced with the actual query result from store.
   */
  renderRightGridBodyCell({columnIndex, key, rowIndex, style: defaultStyle }) {
    // Skips the first two columns since those are fixed
    // and handled by the Left Grid.
    if (columnIndex < 2)
      return

    return (
      <div className={ style.tableCell } key={ key } style={ defaultStyle }>
        { this.state.data[rowIndex].columns[columnIndex - 1] || '0' }
      </div>
    )
  }

  /**
   * Returns the element for the fixed left grid. Depending on
   * the column index it returns a formatted identity cell
   * or a formatted score cell
   */
  renderLeftGridBodyCell({ columnIndex, key, rowIndex, style: defaultStyle }) {
    if (columnIndex === 0) {
      // Pull dummy data.
      // @TODO Get from query results in store.
      const avatarUrl = 'https://api.adorable.io/avatars/40/abott@adorable.png'
      const id = this.state.data[rowIndex].identity

      // Format that identity cell, bro.
      return (
        <div className={ classNames(style.tableCell, style.tableIdentityCell) } key={ key } style={ defaultStyle }>
          <img src={ avatarUrl } />
          { id }
        </div>
      )
    }

    // Pull from dummy data.
    // @TODO Pull from store
    const score = this.state.data[rowIndex].columns[0]

    // Format the score cell
    return (
      <div className={ style.tableCell } key={ key } style={ defaultStyle }>
        { score }
      </div>
    )
  }

  /**
   * Returns the fixed widths for the first two columns.
   */
  calculateColumnWidth({ index }) {
    // Returns a 300px width value if the column is the Identity column.
    if ( index === 0 ) {
      return 300
    }

    // Returns a 200px width value for other columns aka the Score column.
    return 200
  }

  // Huge render function.
  render() {

    // @NOTE These values will need to be derived from the
    // query data!
    const columnCount = GRID_HEADERS.length
    const rowCount = DATA_SCHMATA.length

    return [
      <div className={ style.header }>
        <h1 className={ style.title }>People</h1>
      </div>,
      <div className={ style.container }>
        <div className={ style.activeUsers }>
          <h1 className={ style.count }>1337 Active Users</h1>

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
              <div className={style.masterGrid}>
                <div
                  className={ classNames(style.leftGrid, style.topGrid) }>
                  <Grid
                    cellRenderer={this.renderHeaderCell}
                    className={style.HeaderGrid}
                    width={500}
                    height={ROW_HEIGHT}
                    rowHeight={ROW_HEIGHT}
                    columnWidth={this.calculateColumnWidth}
                    rowCount={1}
                    columnCount={2}
                  />
                </div>
                <div
                  className={ classNames(style.leftGrid, style.bottomGrid) }
                  style={{ top: ROW_HEIGHT }}>
                  <Grid
                    overscanColumnCount={OVERSCAN_COL_COUNT}
                    overscanRowCount={OVERSCAN_ROW_COUNT}
                    cellRenderer={this.renderLeftGridBodyCell}
                    columnWidth={this.calculateColumnWidth}
                    columnCount={2}
                    className={style.gridComponent}
                    height={TABLE_HEIGHT - scrollbarSize()}
                    rowHeight={ROW_HEIGHT}
                    rowCount={rowCount}
                    scrollTop={scrollTop}
                    onScroll={onScroll}
                    width={500}
                  />
                </div>
                <div className={style.rightGrid}>
                  <AutoSizer disableHeight>
                    {( {width }) => (
                      <div>
                        <div
                          style={{
                            height: ROW_HEIGHT,
                            width,
                          }}>
                          <ColumnSizer
                            columnMinWidth={200}
                            columnCount={columnCount}
                            width={width}>
                            {({ adjustedWidth, columnWidth, registerChild }) => (
                            <Grid
                              className={style.headerGrid}
                              columnWidth={({ index }) => {
                                if (index === 0) {
                                  return 300
                                } else if (index === 1) {
                                  return 200
                                }

                                return columnWidth
                              }}
                              columnCount={columnCount}
                              height={ROW_HEIGHT}
                              overscanColumnCount={OVERSCAN_COL_COUNT}
                              cellRenderer={this.renderRightGridHeaderCell}
                              rowHeight={ROW_HEIGHT}
                              rowCount={1}
                              scrollLeft={scrollLeft}
                              width={adjustedWidth} />
                            )}
                            </ColumnSizer>
                        </div>
                        <div
                          style={{
                            TABLE_HEIGHT,
                            width: width - scrollbarSize(),
                          }}>
                          <ColumnSizer
                            columnMinWidth={200}
                            columnCount={columnCount}
                            width={width}>
                            {({ adjustedWidth, columnWidth, registerChild }) => (
                            <Grid
                              ref={ registerChild }
                              className={style.bodyGrid}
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
                              cellRenderer={ this.renderRightGridBodyCell }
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
      </div>
    ]
  }
}
