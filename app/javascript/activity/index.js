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

import styles from './index.scss';

const DEFAULT_EVENT_FILTER = 'scored';
const OPTIONS = [
  { name: 'Scored events', key: 'scored' },
  { name: 'Non-scored events', key: 'nonscored' },
  { name: 'All events', key: 'all' }
];

const COLUMNS = [
  {
    name: 'Event Name',
    type: 'bold',
    render: ({ id, name }) => <Link to={`/activity/${id}`}>{titleize(name)}</Link>
  },
  {
    name: 'Active Users',
    render: ({ active_users }) => active_users
  },
  {
    name: 'Total Events',
    render: ({ total_events }) => total_events
  },
  {
    name: 'Avg times per user',
    render: ({ active_users, total_events }) => round(total_events / active_users, 1)
  },
  {
    name: 'Avg score of users',
    type: 'donut',
    render: ({ avg_score }) => round((avg_score * 100), 0)
  }
];

@getScore({ Loading: <h1>Loading...</h1> })
export default class Activity extends Component {
  state = {
    lookback: 7,
    activity: []
  };

  componentDidMount () {
    this._fetch();
  }

  _fetch (eventFilter = DEFAULT_EVENT_FILTER) {
    const { score } = this.props;
    const url = `/scores/${score.id}/activity?event_filter=${eventFilter}`;

    get(url, ({ lookback, activity }) => {
      this.setState({ activity, lookback });
    });
  }

  onChange ({ key }) {
    this._fetch(key);
  }

  render() {
    const { activity, lookback } = this.state;

    return (
      <Heading>Activity</Heading>,
      <div className={styles.container}>
        <div className={styles.activeUsers}>
          <h1 className={styles.events}>
            <div className={styles.dateRange}>last {lookback} days</div>
            <Select options={OPTIONS} onChange={e => this.onChange(e)} />
          </h1>
          <Table
            columns={COLUMNS}
            data={activity} />
        </div>
      </div>
    );
  }
}
