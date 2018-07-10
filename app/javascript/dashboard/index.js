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
    score(id: $scoreId) {
      id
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
      breakdown {
        id
        name
        totalEvents: total_events
        weight
        totalWeight: total_weight
        percentOfTotalScore: percent_of_total_score
      }
    }
    users(score_id: $scoreId, first: 10, order: DESC, by: "score") {
      results {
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
    accounts(score_id: $scoreId, first: 10, order: DESC, by: "score") {
      results {
        id
        name
        score
        tracking_id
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
    const { error, networkStatus, score, accounts, users } = this.props.data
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
          { score.name } dashboard
        </Heading>

        <div className={style.dashboardContainer}>
          <Summary lookback={score.lookback} {...score.summary} />
          <ChartWithTabs activeUsersCount={score.summary.activeUsers} lastExport={score.lastExport} quantiles={score.quantiles} scoreOverTime={score.scoreOverTime} activeUsersOverTime={score.activeUsersOverTime} />
          <div className={classNames(style.topContainer)}>
            <TopUsers users={users.results} />
            <TopAccounts accounts={accounts} />
          </div>
          <Breakdown events={score.breakdown} />
        </div>
      </div>
    );
  }
}
