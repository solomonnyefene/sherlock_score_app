import React, { Component } from 'react'
import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import getScore from 'components/decorators/get_score'
import lookup from 'decorators/lookup'
import styles from './index.scss'
import Table from 'components/table/simple'
import Paginator from 'components/paginator'
import Heading from 'components/layout/heading'
import { round } from 'util/format'
import AccountSettings from './components/settings'
import Notice from 'components/core/notice'
import Upgrade from './upgrade'
import gql from 'graphql-tag'
import { graphql } from 'react-apollo'
import { withSession } from 'context'

const QUERY = gql`
  query Groups($scoreId: Int!, $limit: Int, $offset: Int, $by: String, $order: DirectionEnum) {
    groups(score_id: $scoreId, limit: $limit, offset: $offset, by: $by, order: $order) {
      count
      limit
      offset
      by
      order
      result {
        id
        trackingId: tracking_id
        name
        score
        totalUsers: total_users
        activeUsers: active_users
        activeUserPercentage: active_user_percentage
      }
    }
  }
`

const COLUMNS = [
  {
    id: 'name',
    name: 'Company',
    type: 'company',
    width: 280,
    render: ({ id, name, trackingId }) => ({ id, name, trackingId })
  },
  {
    id: 'score',
    name: 'Avg Score',
    type: 'donut',
    width: 100,
    render: ({ score }) => round(score * 100, 1)
  },
  {
    id: 'active_users',
    name: "Active Users",
    type: 'number',
    render: ({ activeUsers }) => activeUsers
  },
  {
    id: 'total_users',
    name: "Total Users",
    type: 'number',
    render: ({ totalUsers }) => totalUsers
  },
  {
    id: 'active_user_percentage',
    name: "% Of Users Active",
    type: 'percent',
    render: ({ activeUserPercentage }) => round(activeUserPercentage * 100, 1)
  },
  {
    id: 'created_at',
    name: "Days Since Sign Up",
    type: 'dash'
  }
]

@withSession
@graphql(QUERY, {
  options: props => ({
    variables: {
      scoreId: props.session.score.id,
      limit: 50,
      offset: 0,
      by: 'score',
      order: 'DESC'
    }
  })
})
class Accounts extends Component {

  state = {
    showSettings: false
  }

  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  }

  componentDidMount() {
    analytics.track('Account overview viewed')
  }

  onPageChange = page => {
    const { groups } = this.props.data
    this.props.data.fetchMore({
      variables: {
        offset: (page * groups.limit) - groups.limit,
        limit: groups.limit,
        by: groups.by,
        order: groups.order
      },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) {
          return prev
        }

        return fetchMoreResult
      }
    })
  }

  renderTable = () => {
    const { networkStatus, groups } = this.props.data
    if (networkStatus === 1) {
      return (
        <div className={ styles.segments }>
          <h1 className={ styles.count }>Accounts</h1>
          <Table
            loading={true}
            loaderColumns={COLUMNS} />
        </div>
      )
    }

    return (
      <div className={ styles.segments }>
        <h1 className={ styles.count }>{ groups.count } Accounts</h1>

        <Table
        onSort={this.onSort}
        initialSortBy="score"
        initialSortDirection="DESC"
        data={groups.result}
        columns={COLUMNS}
        fixedColumn={true} />
      <div className={styles.footer}>
        <Paginator
          onPageChange={this.onPageChange}
          total={groups.count}
          perPage={groups.limit}
          totalPages={Math.ceil(groups.count / groups.limit)}
          currentPage={(groups.offset + groups.limit) / groups.limit} />
      </div>
      </div>
    )
  }

  onSettingsClick = () => this.setState(prevState => ({ showSettings: !prevState.showSettings }))
  onSave = () => {
    this.setState({ showSettings: false })
  }
  onSort = ({ sortBy, sortDirection }) => {
    this.props.data.fetchMore({
      variables: { by: sortBy, order: sortDirection },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) {
          return prev
        }

        return fetchMoreResult
      }
    })
  }

  render() {
    const { stripe_plan_id } = this.context.subscription
    const { networkStatus, error } = this.props.data

    // Trial users will get hit with the pay wall so we don't worry about them.
    if (stripe_plan_id === 'watson_monthly' || stripe_plan_id === 'watson_annual') {
      return <Upgrade />
    }

    if (networkStatus === 8) {
      console.error('[Groups] ', error)
    }

    const { showSettings } = this.state
    const { product } = this.props
    const needsMapping = !product.get('account_id_mapping') || !product.get('account_display_name_mapping')

    return (
      <div>
        <Heading>
          Accounts
          <div className={styles.settingsContainer}>
            <a
              className={styles.settingsBtn}
              onClick={this.onSettingsClick}>
              Settings
            </a>
          </div>
        </Heading>
        <div className={ styles.content }>
          <Notice ref={notice => this._notice = notice} />
          { (showSettings || needsMapping) ? <AccountSettings notice={this._notice} onSave={this.onSave} {...this.props} /> : this.renderTable() }
        </div>
      </div>
    )
  }
}

export default Accounts
