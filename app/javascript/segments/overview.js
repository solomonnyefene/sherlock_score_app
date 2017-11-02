import React from 'react'
import styles from './overview.scss'
import { Grid, AutoSizer } from 'react-virtualized'
import 'react-virtualized/styles.css'
import Donut from 'components/donut'

const GRID_HEADERS = [
  'Segment',
  'Avg Score',
  'Active Users',
  'Total Users'
]

const SEGMENTS = [
  { name: 'Highly engaged', avgScore: 88, activeUsers: 22, totalUsers: 44 },
  { name: 'Engaged', avgScore: 77, activeUsers: 22, totalUsers: 44 },
  { name: 'Passive', avgScore: 55, activeUsers: 22, totalUsers: 44 },
  { name: 'Unengaged', avgScore: 40, activeUsers: 22, totalUsers: 44 },
  { name: 'In danger', avgScore: 18, activeUsers: 22, totalUsers: 44 },
]

const ROW_HEIGHT = 56
const TABLE_HEIGHT = SEGMENTS.length * ROW_HEIGHT

const headerRender = ({ columnIndex, rowIndex, key, style: defaultStyle }) =>
  <div className={ styles.tableHeader } key={key} style={defaultStyle}>
    { GRID_HEADERS[columnIndex] }
  </div>

const cellRenderer = ({ columnIndex, rowIndex, key, style: defaultStyle }) => {
  let donut
  if (columnIndex === 1) {
    const avgScore = SEGMENTS[rowIndex].avgScore
    donut = <Donut percent={ avgScore / 100 } />
  }
  return (
    <div className={ styles.tableCell } key={key} style={defaultStyle}>
      { SEGMENTS[rowIndex][Object.keys(SEGMENTS[0])[columnIndex]] }
      { donut }
    </div>
  )
}

const Overview = () => [
  <div className={ styles.header }>
    <h1 className={ styles.title }>Segments</h1>
    <button className={ styles.create }>Create segment</button>
  </div>,
  <div className={ styles.content }>
    <div className={ styles.segments }>
      <AutoSizer disableHeight>
        {({ width }) => [
          <Grid
              cellRenderer={headerRender}
              columnCount={4}
              columnWidth={({ index }) => {
                if (index === 0) {
                  return width * .39
                }

                return width * .19
              }}
              height={ROW_HEIGHT}
              rowCount={1}
              rowHeight={ROW_HEIGHT}
              width={width} />,
          <Grid
              cellRenderer={cellRenderer}
              columnCount={4}
              columnWidth={({ index }) => {
                if (index === 0) {
                  return width * .39
                }

                return width * .19
              }}
              height={TABLE_HEIGHT}
              rowCount={SEGMENTS.length}
              rowHeight={ROW_HEIGHT}
              width={width} />
        ]}
      </AutoSizer>
    </div>
  </div>
]

export default Overview
