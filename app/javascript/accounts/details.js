import React, { Component } from 'react'
import PropTypes from 'prop-types'
import styles from './details.scss'
import classNames from 'classnames'
import { withSession } from 'context'
import Hero from 'components/hero'
import Table from 'components/table/simple'
import Paginator from 'components/paginator'
import { round } from 'util/format'
import { graphql } from 'react-apollo'
import gql from 'graphql-tag'

const QUERY = gql`
query Group($id: Int!, $scoreId: Int!, $limit: Int, $offset: Int, $by: String, $order: DirectionEnum) {
	group(id: $id, score_id: $scoreId) {
		id
    score
    excluded
    totalPeopleCount: total_people_count
    traits {
      name
      value
    }
    activePeople: active_people(limit: $limit, offset: $offset, by: $by, order: $order) {
      count
      limit
      offset
      by
      order
      result {
        id
      	email
        score
        score_change
        score_last_period
        events {
          name
          count
        }
      }
    }
  }
}
`

const NON_EVENT_COLUMNS = ['id', 'email', 'user_id', 'score', 'score_yesterday', 'score_last_period', 'score_change', 'profile_id']
const COLUMNS = [
  {
    id: 'email',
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

@withSession
@graphql(QUERY, {
  options: props => ({
    variables: {
      id: parseInt(props.id),
      scoreId: props.session.score.id,
      limit: 50,
      offset: 0,
      by: 'score',
      order: 'DESC'
    }
  })
})
export default class AccountDetails extends Component {

  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  }

  componentWillUpdate(nextProps) {
    if (this.props.data.loading && !nextProps.data.loading) {
      analytics.track('Account detail viewed', {
        "Account name": (nextProps.data.group.traits.find(t => t.name === 'name') || {}).value
      })
    }
  }

  onSort = ({ sortBy, sortDirection }) => this.props.data.fetchMore({
    variables: { by: sortBy, order: sortDirection },
    updateQuery: (prev, { fetchMoreResult }) => {
      if (!fetchMoreResult) {
        return prev
      }

      return {
        ...prev,
        group: {
          ...prev.group,
          activePeople: fetchMoreResult.group.activePeople
        }
      }
    }
  })

  onPageChange = page => {
    const { group } = this.props.data
    this.props.data.fetchMore({
      variables: {
        offset: (page * group.limit) - group.limit,
        limit: group.limit,
        by: group.by,
        order: group.order
      },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) {
          return prev
        }

        return {
          ...prev,
          group: {
            ...prev.group,
            activePeople: fetchMoreResult.group.activePeople
          }
        }
      }
    })
  }

  render() {
    const { stripe_plan_id } = this.context.subscription

    // Trial users will get hit with the pay wall so we don't worry about them.
    if (stripe_plan_id === 'watson_monthly' || stripe_plan_id === 'watson_annual') {
      return <Upgrade />
    }

    const { data, session } = this.props
    const { networkStatus, error, group } = data
    switch (networkStatus) {
      case 1:
        return "Loading...."
      case 8:
        console.error('[Account > Detail] ', error)
        break
    }

    const name = group.traits.find(t => t.name === 'name') || {}
    let columns = COLUMNS
    if (group.activePeople.result[0]) {
      const eventColumns = group.activePeople.result[0].events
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
        <Hero excluded={group.excluded} id={group.id} scoreId={session.score.id} scope="account" header={name.value} score={round(group.score * 100, 1) || 0} scoreEmoji={''} showAvatar={true} />

        <div className={styles.container}>
          <div className={classNames(styles.people, styles.cell)}>
            <h1 className={ styles.count }>
              <span className={ styles.activeUsers }>{ group.activePeople.count } Active Users</span>
              <span className={ styles.totalUsers }>{ group.totalPeopleCount } total</span>
            </h1>
            <Table
            loading={false}
            loaderColumns={COLUMNS}
            onSort={this.onSort}
            initialSortBy={group.activePeople.by}
            initialSortDirection={group.activePeople.order}
            data={group.activePeople.result}
            columns={columns}
            fixedColumn={true} />
          <div className={styles.footer}>
            <Paginator
              onPageChange={this.onPageChange}
              total={group.activePeople.count}
              perPage={group.activePeople.limit}
              totalPages={Math.ceil(group.activePeople.count / group.activePeople.limit)}
              currentPage={(group.activePeople.offset + group.activePeople.limit) / group.activePeople.limit} />
          </div>
          </div>
        </div>
      </div>
    )
  }
}
