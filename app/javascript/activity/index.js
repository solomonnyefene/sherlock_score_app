import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styles from './index.scss';
import { Link } from 'react-router-dom';
import classNames from 'classnames';
import { difference } from 'underscore';
import { numeric, titleize, ratio, round } from 'util/format';
import Heading from 'components/layout/heading';
import TableWithQuery from 'views/query_boxes/table_with_query';
import Select from 'components/km_select';
import queryMount from 'query/mount';
import { runQuery } from 'query/component_interface';
import getScore from 'components/decorators/get_score';
import Table from 'components/table/simple';

const OPTIONS = [
  { name: 'Scored events', key: 'scored' },
  { name: 'Non-scored events', key: 'nonscored' },
  { name: 'All events', key: 'all' }
];

const COLUMNS = [
  {
    name: 'Event Name',
    type: 'bold',
    render: ({ id, name }) => <Link to={`/activity/${id}`}>{ name }</Link>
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
    render: ({ active_users, total_score }) => round(total_score / active_users, 0)
  }
];

export default class Activity extends Component {
  constructor () {
    super();
    this.state = {
      lookback_in_days: 7,
      activity: []
    };
  }

  componentDidMount () {
    this.fetch('scored')
  }

  fetch = (eventFilter) => {
    let token = document.querySelector('[name=csrf-token]').getAttribute('content');

    fetch(`/scores/1/activity?event_filter=${ eventFilter }`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-CSRF-Token': token
      },
      credentials: 'same-origin'
    }).then(results => {
        return results.json();
    })
    .then(({ data: { lookback_in_days, activity } }) => {
      this.setState({ activity, lookback_in_days });
    });
  }

  onChange = e => {
    this.fetch(e.key)
  }

  render() {
    const { activity, lookback_in_days } = this.state;

    return (
      <Heading>Activity</Heading>,
      <div className={styles.container}>
        <div className={styles.activeUsers}>
          <h1 className={styles.events}>
            <div className={styles.dateRange}>last { lookback_in_days } days</div>
            <Select options={OPTIONS} onChange={this.onChange} />
          </h1>
          <Table
            columns={COLUMNS}
            data={activity} />
        </div>
      </div>
    );
  }
}
