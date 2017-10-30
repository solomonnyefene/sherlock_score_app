import React from 'react'
import style from './index.scss'
import Table from './Table'

const People = () => [
  <div className={ style.header }>
    <h1 className={ style.title }>People</h1>
  </div>,
  <div className={ style.container }>
    <div className={ style.activeUsers }>
      <h1 className={ style.count }>1337 Active Users</h1>
          <Table />
    </div>
  </div>
]

export default People
