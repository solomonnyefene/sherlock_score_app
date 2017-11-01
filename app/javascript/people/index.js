import React, { Component } from 'react'
import classNames from 'classnames'
import style from './index.scss'
import { AutoSizer, ColumnSizer, ScrollSync, Grid } from 'react-virtualized'
import scrollbarSize from 'utils/scrollbarSize'
import 'react-virtualized/styles.css';

const LEFT_COLOR_FROM = hexToRgb('#471061');
const LEFT_COLOR_TO = hexToRgb('#BC3959');
const TOP_COLOR_FROM = hexToRgb('#000000');
const TOP_COLOR_TO = hexToRgb('#333333');

const gridHeaders = [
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

const dataSchmata = [
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
  [ 'https://api.adorable.io/avatars/40/abott@adorable.png', 'gsamson@kissmetrics.com', 80, 20, 80, 5, 1, 4, 20, 88, 5 ],
]


class People extends Component {
  constructor(props) {
    super(props)

    this.state = {
      columnWidth: 75,
      columnCount: gridHeaders.length,
      height: 300,
      overscanColumnCount: 0,
      overscanRowCount: 5,
      rowHeight: 56,
      rowCount: dataSchmata.length,
    }

    this.renderRightGridHeaderCells = this.renderRightGridHeaderCells.bind(this)
    this._renderBodyCell = this._renderBodyCell.bind(this);

  }
  _renderBodyCell({columnIndex, key, rowIndex, style: defaultStyle }) {
    if (columnIndex < 2) {
      return;
    }

    return (
      <div className={ style.tableCell } key={ key } style={ defaultStyle }>
        2
      </div>
    )
  }

  renderRightGridHeaderCells({ columnIndex, key, rowIndex, style }) {
    if (columnIndex < 2) {
      return
    }

    this.renderHeaderCell({ columnIndex, key, rowIndex, style })
  }

  renderHeaderCell({ columnIndex, key, rowIndex, style: defaultStyle }) {
    return (
      <div className={ style.tableHeader } key={key} style={ defaultStyle }>
        { gridHeaders[columnIndex] }
      </div>
    )
  }

  renderLeftGridBodyCell({ columnIndex, key, rowIndex, style: defaultStyle }) {
    if (columnIndex === 0) {
      return (
        <div className={ classNames(style.tableCell, style.tableIdentityCell) } key={ key } style={ defaultStyle }>
          <img src="https://api.adorable.io/avatars/40/abott@adorable.png" />
          gsamson@kissmetrics.com
        </div>
      )
    }

    return (
      <div className={ style.tableCell } key={ key } style={ defaultStyle }>
        88
      </div>
    )
  }

  calculateColumnWidth({ index }) {
    // Returns a 300px width value if the column is the Identity column.
    if ( index === 0 ) {
      return 300
    }

    // Returns a 200px width value for other columns aka the Score column.
    return 200
  }

  _renderLeftSideCell({columnIndex, key, rowIndex, style}) {
    return (
      <div  key={key} style={style}>
        {`R${rowIndex}, C${columnIndex}`}
      </div>
    );
  }

  render() {

    const {
      columnCount,
      columnWidth,
      height,
      overscanColumnCount,
      overscanRowCount,
      rowHeight,
      rowCount,
    } = this.state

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
                    height={rowHeight}
                    rowHeight={rowHeight}
                    columnWidth={this.calculateColumnWidth}
                    rowCount={1}
                    columnCount={2}
                  />
                </div>
                <div
                  className={ classNames(style.leftGrid, style.bottomGrid) }
                  style={{ top: rowHeight }}>
                  <Grid
                    overscanColumnCount={overscanColumnCount}
                    overscanRowCount={overscanRowCount}
                    cellRenderer={this.renderLeftGridBodyCell}
                    columnWidth={this.calculateColumnWidth}
                    columnCount={2}
                    className={style.gridComponent}
                    height={height - scrollbarSize()}
                    rowHeight={rowHeight}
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
                            height: rowHeight,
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
                              height={rowHeight}
                              overscanColumnCount={overscanColumnCount}
                              cellRenderer={this.renderHeaderCell}
                              rowHeight={rowHeight}
                              rowCount={1}
                              scrollLeft={scrollLeft}
                              width={adjustedWidth} />
                            )}
                            </ColumnSizer>
                        </div>
                        <div
                          style={{
                            height,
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
                              height={height}
                              onScroll={onScroll}
                              overscanColumnCount={overscanColumnCount}
                              overscanRowCount={overscanRowCount}
                              cellRenderer={this._renderBodyCell}
                              rowHeight={rowHeight}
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


function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

/**
 * Ported from sass implementation in C
 * https://github.com/sass/libsass/blob/0e6b4a2850092356aa3ece07c6b249f0221caced/functions.cpp#L209
 */
function mixColors(color1, color2, amount) {
  const weight1 = amount;
  const weight2 = 1 - amount;

  const r = Math.round(weight1 * color1.r + weight2 * color2.r);
  const g = Math.round(weight1 * color1.g + weight2 * color2.g);
  const b = Math.round(weight1 * color1.b + weight2 * color2.b);

  return {r, g, b};
}

export default People
