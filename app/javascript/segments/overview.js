import React from 'react'
import { pieData } from 'components/donut'
import { PieChart, Pie } from 'recharts';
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

const ROW_HEIGHT = 56
const TABLE_HEIGHT = SEGMENTS.length * ROW_HEIGHT

const headerRender = ({ columnIndex, rowIndex, key, style: defaultStyle }) =>
  <div className={ styles.tableHeader } key={key} style={defaultStyle}>
    { GRID_HEADERS[columnIndex] }
  </div>

const cellRenderer = ({ columnIndex, rowIndex, key, style: defaultStyle }) => {
  let sidekick // Piechart or Percentage

  // Add a pie chart for score.
  if (columnIndex === 1) {
    const avgScore = SEGMENTS[rowIndex].avgScore
    console.log(pieData)
    sidekick = (
      <div className={ styles.donut }>
        <PieChart width={30} height={30}>
          <Pie data={pieData(avgScore)} cx="50%" cy="50%" startAngle={-270} innerRadius={5} outerRadius={10} animationDuration={300} />
        </PieChart>
      </div>
    )
  }

  // Add a percentage for active users
  if (columnIndex === 2) {
    const activeUsers = SEGMENTS[rowIndex].activeUsers
    const totalUsers = SEGMENTS[rowIndex].totalUsers
    const percentage = Math.floor((activeUsers / totalUsers) * 100)
    sidekick = ` (${ percentage }%)`
  }

  return (
    <div className={ styles.tableCell } key={key} style={defaultStyle}>
      { SEGMENTS[rowIndex][Object.keys(SEGMENTS[0])[columnIndex]] }
      { sidekick }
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
