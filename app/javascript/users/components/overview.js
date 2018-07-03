import PropTypes from 'prop-types'
import React, { Component } from 'react'
import Table from 'components/table/simple'
import Paginator from 'components/paginator'
import { round } from 'util/format'
import styles from './overview.scss'

const NON_EVENT_COLUMNS = ['id', 'email', 'user_id', 'score', 'score_yesterday', 'score_last_period', 'score_change', 'profile_id']
const COLUMNS = [
  {
    id: 'identity',
    name: 'Identity',
    type: 'identity',
    width: 280,
    render: ({ id, email }) => ({ id, email })
  },
  {
    id: 'score',
    name: 'Score',
    type: 'donut',
    width: 100,
    render: ({ score }) => round(score * 100, 1)
  },
  {
    id: 'score_change',
    name: "Change",
    type: 'scoreChange',
    width: 100,
    render: ({ score_change, score_last_period, score }) => ({ score_change, score_last_period, score })
  }
]
const LOADER_EVENTS = [
  {
    name: 'Event A'
  },
  {
    name: 'Event B'
  },
  {
    name: 'Event C'
  },
  {
    name: 'Event D'
  }
]


export default class Overview extends Component {
  static propTypes = {
    error: PropTypes.object.isRequired,
    networkStatus: PropTypes.number.isRequired,
    score: PropTypes.object,
    fetchMore: PropTypes.func.isRequired
  }

  onSort = ({ sortBy, sortDirection }) => this.props.fetchMore({
    variables: { by: sortBy, order: sortDirection },
    updateQuery: (prev, { fetchMoreResult }) => {
      if (!fetchMoreResult) {
        return prev
      }

      return {
        ...prev,
        people: {
          ...prev.people,
          result: fetchMoreResult.people.result
        }
      }
    }
  })

  render() {
    const { networkStatus, people, error } = this.props

    switch (networkStatus) {
      case 1:
        return (
          <Table
            loading={true}
            loaderColumns={[...COLUMNS, ...LOADER_EVENTS]}
            fixedColumn={true}/>
        )
      case 8:
        console.error('[Users > Overview] ', error)
        break
    }

    let columns = COLUMNS
    if (people.result[0]) {
      const eventColumns = people.result[0].events
        .filter(e => NON_EVENT_COLUMNS.indexOf(e.name) == -1)
        .map(e => ({
          id: e.name,
          name: e.name,
          type: 'number',
          width: 150,
          render: row => {
            const event = row.events.find(x => x.name === e.name)
            if (event) {
              return round(event.count, 0)
            }
          }
        }))

        columns = [...columns, ...eventColumns]
    }

    return (
      <div>
        <Table
          onSort={this.onSort}
          initialSortBy={people.by}
          initialSortDirection={people.order}
          data={people.result}
          columns={columns}
          fixedColumn={true}
        />
        <div className={styles.footer}>
          <Paginator
            total={people.count}
            perPage={people.limit}
            currentPage={(people.offset + people.limit) / people.limit} />
        </div>
      </div>
    )
  }
}
