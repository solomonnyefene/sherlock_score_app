import React from 'react'
import styles from './overview.scss'
import { Grid, AutoSizer } from 'react-virtualized'
import 'react-virtualized/styles.css'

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

const cellRenderer = ({ columnIndex, rowIndex, key, style: defaultStyle }) =>
  <div key={key} style={defaultStyle}>
    { SEGMENTS[rowIndex][Object.keys(SEGMENTS)[columnIndex]] }
  </div>

const Overview = () => [
  <div className={ styles.header }>
    <h1 className={ styles.title }>Segments</h1>
    <button className={ styles.create }>Create segment</button>
  </div>,
    <AutoSizer disableHeight>
      {({ width }) => (
        <Grid
            cellRenderer={cellRenderer}
            columnCount={4}
            columnWidth={100}
            height={300}
            rowCount={SEGMENTS.length}
            rowHeight={30}
            width={width} />
      )}
    </AutoSizer>
]

export default Overview
