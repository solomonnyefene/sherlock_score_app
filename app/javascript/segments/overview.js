import React from 'react'
import { Table, Column, AutoSizer } from 'react-virtualized'
import 'react-virtualized/styles.css';
import styles from './overview.scss'

const SEGMENTS = [
  { name: 'Highly engaged', avgScore: 88, activeUsers: 22, totalUsers: 44 },
  { name: 'Engaged', avgScore: 77, activeUsers: 22, totalUsers: 44 },
  { name: 'Passive', avgScore: 55, activeUsers: 22, totalUsers: 44 },
  { name: 'Unengaged', avgScore: 40, activeUsers: 22, totalUsers: 44 },
  { name: 'In danger', avgScore: 18, activeUsers: 22, totalUsers: 44 },
]

const Overview = () => [
  <div className={ styles.header }>
    <h1 className={ styles.title }>Segments</h1>
    <button className={ styles.create }>Create segment</button>
  </div>,
  <div className={ styles.content }>
    <AutoSizer disableHeight>
      {({ width }) => (
        <Table
          width={width}
          height={800}
          headerHeight={30}
          rowHeight={30}
          rowCount={SEGMENTS.length}
          rowGetter={({ index }) => SEGMENTS[index]}>
          <Column
            label='Segment'
            dataKey='name'
            width={ width * .4 } />
          <Column
            label='Avg Score'
            dataKey='avgScore'
            width={ width * .2 } />
          <Column
            label='Active Score'
            dataKey='activeUsers'
            width={ width * .2 } />
          <Column
            label='Total Users'
            dataKey='totalUsers'
            width={ width * .2 } />
        </Table>
      )}
    </AutoSizer>
  </div>
]

export default Overview
