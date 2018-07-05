import PropTypes from 'prop-types'
import React, { Component } from 'react'
import Heading from 'components/layout/heading'
import Overview from './components/overview'
import { withSession } from 'context'
import gql from 'graphql-tag'
import { graphql } from 'react-apollo'
import styles from './index.scss'

const LOOKBACK_ENUM_TO_DAYS = {
  "ONE_DAY": 1,
  "SEVEN_DAYS": 7,
  "THIRTY_DAYS": 30
}

const QUERY = gql`
query User($scoreId: Int!, $limit: Int, $offset: Int, $by: String, $order: DirectionEnum) {
  score(id: $scoreId) {
    lookback
  }
  people(score_id: $scoreId, limit: $limit, offset: $offset, by: $by, order: $order) {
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
      trending_indicator
      events {
        name
        count
      }
    }
  }
}
`

@withSession
@graphql(QUERY, {
  options: props => ({
    fetchPolicy: 'cache-and-network',
    variables: {
      scoreId: props.session.score.id,
      limit: 50,
      offset: 0,
      by: 'score',
      order: 'DESC'
    }
  })
})
export default class Users extends Component {
  componentDidMount() {
    analytics.track('User overview viewed')
  }

  render() {
    const { data } = this.props

    return (
      <div>
        <Heading>
          Users
          { data.score && <div className={styles.dateRange}>last {LOOKBACK_ENUM_TO_DAYS[data.score.lookback]} days</div> }
        </Heading>
        <div className={styles.content}>
          <div className={styles.activeUsers}>
            <Overview {...data} />
          </div>
        </div>
      </div>
    )
  }
}
