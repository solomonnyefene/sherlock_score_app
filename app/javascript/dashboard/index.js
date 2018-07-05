import PropTypes from 'prop-types';
import React, { Component } from 'react';
import style from './index.scss';
import classNames from 'classnames';
import Summary from './components/summary';
import ChartWithTabs from './components/chart_with_tabs';
import TopUsers from './components/top_users';
import TopAccounts from './components/top_accounts';
import Breakdown from './components/breakdown';
import getScore from 'components/decorators/get_score'
import BackboneConnections from 'higher_orders/backbone_connections';
import Heading from 'components/layout/heading'
import gql from 'graphql-tag'
import { graphql } from 'react-apollo'
import { withSession } from 'context'

const QUERY = gql`
  query Dashboard($scoreId: Int!) {
    dashboard: score(id: $scoreId) {
      name
      lookback
      lastExport: last_export
      summary {
        activeUsers: active_users
        avgScore: avg_score
        scoreOverTime: score_over_time {
          avgScore: avg_score
          totalScore: total_score
        }
        totalScore: total_score
      }
      quantiles {
        bucket
        count
        segmentId: segment_id
      }
      scoreOverTime: over_time {
        daysAgo: days_ago
        avgScore: avg_score
        totalScore: total_score
      }
      activeUsersOvertime: active_users_over_time{
        daysAgo: days_ago
        activeUsers: active_users
      }
      users: people(limit: 10, by: "score", order: DESC) {
        count
        limit
        offset
        by
        order
        result {
          id
          email
          score
          scoreChange: score_change
          scoreLastPeriod: score_last_period
          trendingIndicator: trending_indicator
          events {
            name
            count
          }
        }
      }
      accounts: groups(limit: 10, by: "score", order: DESC) {
        count
        limit
        offset
        by
        order
        result {
          id
          name
          score
        }
      }
      breakdown {
        id
        name
        totalEvents: total_events
        weight
        totalWeight: total_weight
        percentOfTotalScore: percent_of_total_score
      }
    }
  }
`

@withSession
@graphql(QUERY, { options: props => ({ variables: { scoreId: props.session.score.id } }) })
export default class Dashboard extends Component {
  static propTypes = {
    session: PropTypes.object.isRequired,
    data: PropTypes.object.isRequired
  }

  render () {
    const { error, networkStatus, dashboard } = this.props.data
    switch (networkStatus) {
      case 1:
        return (
          <Heading>
            Loading...
          </Heading>
        )
      case 8:
        console.error('[Dashboard] ', error)
        alert(error.message)
    }

    return (
      <div>
        <Heading>
          { dashboard.name } dashboard
        </Heading>

        <div className={style.dashboardContainer}>
          <Summary lookback={dashboard.lookback} {...dashboard.summary} />
          <ChartWithTabs lastExport={dashboard.lastExport} quantiles={dashboard.quantiles} scoreOverTime={dashboard.scoreOverTime} activeUsersOverTime={dashboard.activeUsersOverTime} />
          <div className={classNames(style.topContainer)}>
            <TopUsers users={dashboard.users.result} />
            <TopAccounts accounts={dashboard.accounts} />
          </div>
          <Breakdown events={dashboard.breakdown} />
        </div>
      </div>
    );
  }
}
