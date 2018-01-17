import React, { Component } from 'react'
import { Link } from 'react-router-dom'
import styles from './detail.scss'

import Heading from 'components/layout/heading'
import Table from 'components/table/simple'

import Scores from 'collections/scores'
import getEvents from 'components/decorators/get_events'

import { toCapitalizedWords } from 'util/casing'

const BUCKET_NAMES = [
  'Less Engaged',
  'Passive',
  'Engaged',
  'Most Engaged'
]

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 400,
    render: ({ id, email }) => ({ id, email })
  },
  {
    name: 'Score',
    type: 'donut',
    render: ({ score }) => score
  }
];

@getEvents({ loader: 'Loading events...' })
class SegmentsDetail extends Component {
  state = {
    count: 0,
    users: [],
    eventIds: []
  }

  componentWillMount() {
    const { bucket } = this.props
    let token = document.querySelector('[name=csrf-token]').getAttribute('content');

    fetch(`/scores/1/segments/${ bucket }`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-CSRF-Token': token
      },
      credentials: 'same-origin'
    })
    .then(results => results.json())
    .then(this.handleQueryResult);
  }

  handleQueryResult = ({ data: { count, users, eventIds }}) => {
    this.setState({ count, users, eventIds })
  }

  render() {
    const { bucket, product } = this.props
    const { count, users, eventIds } = this.state
    const bucketName = BUCKET_NAMES[bucket - 1]
    const columns = [
      ...COLUMNS,
      ...eventIds.map(id => ({ name: product.findEventByIndex(id).get('name'), render: (row) => row[id] }))
    ]

    return (
      <div>
        <Heading><Link to="/segments">Segments</Link> / { bucketName }</Heading>
        <div className={ styles.container }>
          <div className={ styles.activeUsers }>
            <h1>{ count } Active Users</h1>
            <Table onSort={console.log} data={users} columns={columns} fixedColumn={true} />
          </div>
        </div>
      </div>
    )
  }
}

export default SegmentsDetail
