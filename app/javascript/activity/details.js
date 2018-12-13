import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { Link } from 'react-router-dom';
import classNames from 'classnames';
import filter from 'lodash/filter';
import Heading from 'components/layout/heading';
import TopUsers from './components/top_users';
import TopAccounts from './components/top_accounts';
import CountsOverTime from './components/counts_over_time';
import { numeric, round } from 'util/format';
import Select from 'components/km_select';
import gql from 'graphql-tag';
import { graphql } from 'react-apollo';
import { injectStores } from 'lib/stores';
import styles from './details.scss';

const QUERY = gql`
  query Event($id: Int!, $scoreId: Int!, $lookback: Int!) {
    event(id: $id, score_id: $scoreId, lookback: $lookback) {
          id
          name
          activeUsers: active_users
          totalEvents: total_events
          avgEventsPerUser: avg_events_per_user
          avgScorePerUser: avg_score_of_user
          occurrencesOverTime: occurrences_over_time {
            weeks_ago
            count
          }
          peopleOverTime: people_over_time {
            weeks_ago
            count
          }
          topUsers: top_users(lookback: $lookback) {
            id
            tracking_id
            email
            score
            count
          }
          topGroups: top_accounts(lookback: $lookback) {
            id
            name
            score
            count
          }
    }
  }
`

const urlParams = new URLSearchParams(window.location.search)
const LOOKBACK_OPTIONS = [
  { name: 'Today', key: 0 },
  { name: 'Yesterday', key: 1 },
  { name: 'Last 7 days', key: 7 },
  { name: 'Last 30 days', key: 30 },
]

const stores = {
  scoresStore: 'scoresStore'
};

const options = ({ id, scoresStore }) => ({
  fetchPolicy: 'cache-and-network',
  variables: {
    id: parseInt(id, 10),
    scoreId: scoresStore.currentScoreId,
    lookback: parseInt(urlParams.get('lookback'), 10) || scoresStore.currentScore.lookback,
  }
});

@injectStores(stores)
@observer
@graphql(QUERY, { options })
class ActivityDetail extends Component {
  static contextTypes = {
    lastExport: PropTypes.string.isRequired,
  };

  constructor(props) {
    super(props)
    this.state = {
      lookback: props.data.variables.lookback
    }
  }

  componentWillUpdate(nextProps) {
    if (this.props.data.loading && !nextProps.data.loading) {
      analytics.track('Activity detail viewed', {
        "Event name": nextProps.data.event.name
      })
    }
  }

  _renderTile ({ name, value }) {
    return (
      <div key={name}>
        <span>{name}</span>
        <h2>{value}</h2>
      </div>
    )
  }

  onLookbackChange = ({ key }) => {
    this.setState({ lookback: key })
    this.props.data.fetchMore({
      variables: { lookback: key },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) {
          return prev
        }

        return fetchMoreResult
      }
    })
  }

  render() {
    const { scoresStore, data } = this.props
    const { networkStatus, error, event } = data
    switch (networkStatus) {
      case 1:
        return "Loading..."
      case 8:
        console.error('[Activity] ', error)
    }

    const tiles = [
      { name: 'Total users', value: numeric(event.activeUsers) },
      { name: 'Total times', value: numeric(event.totalEvents) },
      { name: 'Times per user', value: round(event.avgEventsPerUser, 1) },
      { name: 'Avg score', value: round(event.avgScorePerUser * 100, 0) }
    ]

    const topGroups = filter(event.topGroups, topGroup => topGroup.count > 0)

    return (
      <div>
        <Heading>
          <Link to={`/scores/${scoresStore.currentScoreId}/activity`}>Activity</Link> / { event.name }
          <div className={styles.lookback}>
            <Select options={LOOKBACK_OPTIONS} onChange={this.onLookbackChange} value={this.state.lookback} />
          </div>
        </Heading>

        <div className={styles.container}>
          <div className={classNames(styles.stats, styles.cell)}>
            {tiles.map(this._renderTile)}
          </div>
          <div className={classNames(styles.overTime, styles.cell)}>
            <CountsOverTime
              occurrencesOverTime={event.occurrencesOverTime}
              peopleOverTime={event.peopleOverTime}
              lastExport={this.context.lastExport}
            />
          </div>
          <div className={styles.topUsers}>
            <TopUsers topUsers={event.topUsers} />
          </div>
          <div className={styles.accounts}>
            <TopAccounts topAccounts={topGroups} />
          </div>
        </div>
      </div>
    )
  }
}

export default ActivityDetail
