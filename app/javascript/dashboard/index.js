import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import style from 'dashboard/index.scss';
import classNames from 'classnames';
import Summary from './components/summary';
import ChartWithTabs from './components/chart_with_tabs';
import TopUsers from './components/top_users';
import TopAccounts from './components/top_accounts';
import Breakdown from './components/breakdown';
import Heading from 'components/layout/heading'
import gql from 'graphql-tag'
import { graphql } from 'react-apollo'
import { injectStores } from 'lib/stores';
import Loading from 'components/loading';
import {
  APOLLO_LOADING, APOLLO_SET_VARIABLES, APOLLO_FETCH_MORE, APOLLO_REFETCH,
  APOLLO_POLL, APOLLO_READY, APOLLO_ERROR
} from 'constants/apollo';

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

const stores = {
  scoresStore: 'scoresStore'
};

const options = ({ scoresStore }) => ({
  variables: {
    scoreId: scoresStore.currentScoreId
  }
});

@injectStores(stores)
@observer
@graphql(QUERY, { options })
export default class Dashboard extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    data: PropTypes.object.isRequired,
    error: PropTypes.string,
  };

  _renderLoadingState () {
    return <div className={style.loadingContainer}><Loading /></div>;
  }

  _renderErrorState () {
    console.error('[Dashboard]', this.props.error);

    return <Heading>There was an error loading your dashboard.</Heading>;
  }

  _renderDashboard () {
    const { scoresStore } = this.props;
    const { score, users, accounts } = this.props.data;

    return (
      <div>
        <Heading>
          {scoresStore.currentScore.name} dashboard
        </Heading>
        <div className={style.dashboardContainer}>
          <Summary
            lookback={score.lookback}
            {...score.summary}
          />
          <ChartWithTabs
            activeUsersCount={score.summary.activeUsers}
            lastExport={score.lastExport}
            quantiles={score.quantiles}
            scoreOverTime={score.scoreOverTime}
            activeUsersOverTime={score.activeUsersOverTime}
          />
          <div className={classNames(style.topContainer)}>
            <TopUsers users={users.results} />
            <TopAccounts accounts={accounts} />
          </div>
          <Breakdown events={score.breakdown} />
        </div>
      </div>
    );
  }

  render () {
    switch (this.props.data.networkStatus) {
      case APOLLO_LOADING:
      case APOLLO_SET_VARIABLES:
      case APOLLO_FETCH_MORE:
      case APOLLO_REFETCH:
      case APOLLO_POLL: return this._renderLoadingState();
      case APOLLO_READY: return this._renderDashboard();
      case APOLLO_ERROR: return this._renderErrorState();
      default:
        return null;
    }
  }
}
