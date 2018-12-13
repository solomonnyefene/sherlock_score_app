import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { Link } from 'react-router-dom';
import { round, numeric } from 'util/format';
import Heading from 'components/layout/heading';
import Select from 'components/km_select';
import Table from 'components/table/simple';
import { titleize } from 'util/format';
import Paginator from 'components/paginator';
import LoadingTable from 'components/loading_table';
import gql from 'graphql-tag';
import { graphql } from 'react-apollo';
import { injectStores } from 'lib/stores';
import styles from './index.scss';
import {
  APOLLO_LOADING, APOLLO_SET_VARIABLES, APOLLO_FETCH_MORE, APOLLO_REFETCH,
  APOLLO_POLL, APOLLO_READY, APOLLO_ERROR
} from 'constants/apollo';

const QUERY = gql`
  query ActivityEvents($scoreId: Int!, $filter: EventsFilter!, $lookback: Int!, $first: Int, $after: Int, $by: String, $order: Order) {
    events(score_id: $scoreId, filter: $filter, lookback: $lookback, first: $first, after: $after, by: $by, order: $order) {
      total
      first
      after
      order
      by
      results {
        id
        name
        activeUsers: active_users
        totalEvents: total_events
        avgEventsPerUser: avg_events_per_user
        avgScorePerUser: avg_score_of_user
      }
    }
  }
`;

const LOOKBACK_OPTIONS = [
  { name: 'Today', key: 0 },
  { name: 'Yesterday', key: 1 },
  { name: 'Last 7 days', key: 7 },
  { name: 'Last 30 days', key: 30 },
  { name: 'Ever', key: -1 },
];
const OPTIONS = [
  { name: 'Scored events', key: 'SCORED' },
  { name: 'Non-scored events', key: 'NONSCORED' },
  { name: 'All events', key: 'ALL' }
];

const stores = {
  scoresStore: 'scoresStore',
};

const options = ({ scoresStore }) => ({
  fetchPolicy: 'cache-and-network',
  variables: {
    scoreId: scoresStore.currentScoreId,
    filter: 'SCORED',
    lookback: scoresStore.currentScore.lookback,
    first: 50,
    after: 0,
    by: 'active_users',
    order: 'DESC'
  }
});

@injectStores(stores)
@observer
@graphql(QUERY, { options })
export default class Activity extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  constructor (props) {
    super(props);

    this.state = {
      by: props.data.variables.by,
      order: props.data.variables.order,
      filter: props.data.variables.filter,
      lookback: props.data.variables.lookback
    };
  }

  componentDidMount () {
    analytics.track('Activity tab viewed');
  }

  onFilterChange = ({ key }) => {
    this.setState({ filter: key })
    this.props.data.fetchMore({
      variables: { filter: key, lookback: this.state.lookback, by: this.state.by, order: this.state.order },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) {
          return prev
        }

        return {
          ...prev,
          events: fetchMoreResult.events
        }
      }
    })
  }

  onLookbackChange = ({ key }) => {
    this.setState({ lookback: key })
    this.props.data.fetchMore({
      variables: { lookback: key, filter: this.state.filter, by: this.state.by, order: this.state.order  },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) {
          return prev
        }

        return {
          ...prev,
          events: fetchMoreResult.events
        }
      }
    })
  }

  onSort = ({ sortBy, sortDirection }) => {
    this.setState({ by: sortBy, order: sortDirection })
    this.props.data.fetchMore({
      variables: { by: sortBy, order: sortDirection, lookback: this.state.lookback, filter: this.state.filter },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) {
          return prev
        }

        return {
          ...prev,
          events: fetchMoreResult.events
        }
      }
    })
  }

  _getColumns ({ scoreId, lookback }) {
    return [
      {
        id: 'name',
        name: 'Event Name',
        type: 'bold',
        render: ({ id, name }) => (
          <Link to={`/scores/${scoreId}/activity/${id}?lookback=${lookback}`}>
            {titleize(name)}
          </Link>
        )
      },
      {
        id: 'active_users',
        name: 'Active Users',
        render: ({ activeUsers }) => numeric(activeUsers)
      },
      {
        id: 'total_events',
        name: 'Total Events',
        render: ({ totalEvents }) => numeric(totalEvents)
      },
      {
        id: 'avg_times_per_user',
        name: 'Avg times per user',
        render: ({ avgEventsPerUser }) => round(avgEventsPerUser, 0)
      },
      {
        id: 'avg_score',
        name: 'Avg score of users',
        type: 'donut',
        render: ({ avgScorePerUser }) => round((avgScorePerUser * 100), 0)
      }
    ];
  }

  _renderLoading () {
    const { scoresStore } = this.props;
    const columns = this._getColumns({
      scoreId: scoresStore.currentScoreId,
      lookback: 7
    });

    return (
      <div>
        <Heading>Activity</Heading>
        <div className={styles.container}>
          <div className={styles.activeUsers}>
            <div className={styles.loading}></div>
            <LoadingTable rows={20} columns={columns} />
          </div>
        </div>
      </div>
    );
  }

  _renderError () {
    console.error('[Activity] ', this.props.error)

    return <Heading>There was an error loading your activity.</Heading>;
  }

  _renderDetails () {
    const { filter, lookback, by, order } = this.state
    const { scoresStore, data: { events } } = this.props;
    const columns = this._getColumns({
      scoreId: scoresStore.currentScoreId, lookback
    });

    return (
      <div>
        <Heading>Activity</Heading>
        <div className={styles.container}>
          <div className={styles.activeUsers}>
            <h1 className={styles.events}>
              <div className={styles.dateRange}>
                <Select
                  options={LOOKBACK_OPTIONS}
                  onChange={this.onLookbackChange}
                  value={lookback}
                />
              </div>
              <Select
                options={OPTIONS}
                onChange={this.onFilterChange}
                value={filter}
              />
            </h1>
            <Table
              initialSortBy={by}
              initialSortDirection={order}
              onSort={this.onSort}
              columns={columns}
              data={events.results}
            />
          </div>
        </div>
      </div>
    )
  }

  render () {
    switch (this.props.data.networkStatus) {
      case APOLLO_LOADING:
      case APOLLO_SET_VARIABLES:
      case APOLLO_FETCH_MORE:
      case APOLLO_REFETCH:
      case APOLLO_POLL:
        return this._renderLoading();
      case APOLLO_READY:
        return this._renderDetails();
      case APOLLO_ERROR:
        return this._renderError();
      default:
        return null;
    }
  }
}
