import React, { Component } from 'react'
import { Link } from 'react-router-dom'

import Heading from 'components/layout/heading'
import FixedTable from 'components/fixed_table'

import styles from './detail.scss'

// Fake data makes the world go round.
const segment = {
  name: 'Highly Engaged'
}

class SegmentsDetail extends Component {
  render() {
    const {
      name
    } = segment
    return (
      <div>
        <Heading><Link to="/segments">Segments</Link> / { name }</Heading>
        <div className={ styles.content }>
          <div className={ styles.card }>
            <h1 className={ styles.count }>244 Active Users</h1>
            <FixedTable />
          </div>
        </div>
      </div>
    )
  }
}

export default SegmentsDetail
