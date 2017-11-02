import React, { Component } from 'react'
import classNames from 'classnames'
import { AutoSizer, ColumnSizer, ScrollSync, Grid } from 'react-virtualized'
import scrollbarSize from 'utils/scrollbarSize' // Necessary?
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

// Just some fake data
const DATA_SCHMATA = [
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 88, 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
]

export default class People extends Component {

  constructor(props) {
    super(props)

    this.renderRightGridHeaderCell = this.renderRightGridHeaderCell.bind(this)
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
    return (
      <div className={ style.tableHeader } key={key} style={ defaultStyle }>
        { GRID_HEADERS[columnIndex] }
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
        { DATA_SCHMATA[rowIndex][columnIndex] }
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
      const avatarUrl = DATA_SCHMATA[rowIndex][0]
      const id = DATA_SCHMATA[rowIndex][1]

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
    const score = DATA_SCHMATA[rowIndex][2]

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
