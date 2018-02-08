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
    render: ({ active_users, total_events }) => round(total_events / active_users, 1)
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
  id: 'activity',
  path: '/activity',
  params: {
    event_filter: DEFAULT_EVENT_FILTER
  },
  loader: <Loading />
})
export default class Activity extends Component {

  onChange ({ key }) {
    const { score, updateParams } = this.props
    updateParams({ event_filter: key })
  }

  _renderTable () {
    const { loading, activity, onSort } = this.props;

    if (loading) {
      return <LoadingTable rows={20} columns={COLUMNS} />;
    } else {
      return <Table onSort={onSort} columns={COLUMNS} data={activity} />;
    }
  }

  render() {
    const { lookback, ...paginator } = this.props;

    return (
      <div>
        <Heading>Activity</Heading>
        <div className={styles.container}>
          <div className={styles.activeUsers}>
            <h1 className={styles.events}>
              <div className={styles.dateRange}>last {lookback} days</div>
              <Select options={OPTIONS} onChange={e => this.onChange(e)} />
            </h1>
            {this._renderTable()}
            <Paginator {...paginator} />
          </div>
        </div>
      </div>
    );
  }
}
