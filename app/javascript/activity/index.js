import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { round } from 'util/format';
import Heading from 'components/layout/heading';
import Select from 'components/km_select';
import Table from 'components/table/simple';
import { get } from 'util/request_helpers';
import { titleize } from 'util/format';
import getScore from 'components/decorators/get_score';
import lookup from 'decorators/lookup';
import Paginator from 'components/paginator'
import LoadingTable from 'components/loading_table';

import styles from './index.scss';

const DEFAULT_EVENT_FILTER = 'scored';
const OPTIONS = [
  { name: 'Scored events', key: 'scored' },
  { name: 'Non-scored events', key: 'nonscored' },
  { name: 'All events', key: 'all' }
];

const COLUMNS = [
  {
    id: 'name',
    name: 'Event Name',
    type: 'bold',
    render: ({ id, name }) => <Link to={`/activity/${id}`}>{titleize(name)}</Link>
  },
  {
    id: 'active_users',
    name: 'Active Users',
    render: ({ active_users }) => active_users
  },
  {
    id: 'total_events',
    name: 'Total Events',
    render: ({ total_events }) => total_events
  },
  {
    id: 'avg_times_per_user',
    name: 'Avg times per user',
    render: ({ avg_times_per_user }) => round(avg_times_per_user, 0)
  },
  {
    id: 'avg_score',
    name: 'Avg score of users',
    type: 'donut',
    render: ({ avg_score }) => round((avg_score * 100), 0)
  }
];

const Loading = () => (
  <div>
    <Heading>Activity</Heading>
    <div className={styles.container}>
      <div className={styles.activeUsers}>
        <div className={styles.loading}></div>
        <LoadingTable rows={20} columns={COLUMNS} />
      </div>
    </div>
  </div>
);

@getScore({ loader: <Loading /> })
@lookup({
  id: 'activityQuery',
  path: ({ score }) => `/scores/${score.id}/activity`,
  params: {
    event_filter: DEFAULT_EVENT_FILTER
  },
  loader: <Loading />
})
export default class Activity extends Component {

  componentDidMount() {
    analytics.track('Activity tab viewed');
  }

  onChange ({ key }) {
    const { score, activityQuery: { updateParams } } = this.props
    updateParams({ event_filter: key })
  }

  render() {
    const { activityQuery } = this.props;
    const { data:{ lookback, activity }, onSort, params: { event_filter }, ...paginator } = activityQuery;

    return (
      <div>
        <Heading>Activity</Heading>
        <div className={styles.container}>
          <div className={styles.activeUsers}>
            <h1 className={styles.events}>
              <div className={styles.dateRange}>last {lookback} days</div>
              <Select options={OPTIONS} onChange={e => this.onChange(e)} value={event_filter} />
            </h1>
            <Table onSort={onSort} columns={COLUMNS} data={activity} />
            <Paginator {...paginator} />
          </div>
        </div>
      </div>
    );
  }
}
