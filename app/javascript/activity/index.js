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
  { name: 'Non-scored events', key: 'unscored' },
  { name: 'All events', key: 'all' }
];

const COLUMNS = [
  {
    name: 'Event ID',
    type: 'bold'
  },
  {
    name: 'Active Users'
  },
  {
    name: 'Total Events'
  },
  {
    name: 'Times per user'
  },
  {
    name: 'Avg score of users'
  }
];

@getScore({ loader: 'Loading score...' })
export default class Activity extends Component {
  constructor () {
    super();
    this.state = {
      activity: []
    };
  }

  componentDidMount () {
    let token = document.querySelector('[name=csrf-token]').getAttribute('content');

    fetch('/activity', {
      method: 'POST',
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
      .then(({ data }) => {
        data.forEach(r => r.splice(3, 0, Math.round(r[2] / r[1], 1)))
        this.setState({ activity: data });
      });
  }

  render() {
    const { score } = this.props;
    const { activity } = this.state;
    const config = score.getConfig();

    return (
      <Heading>Activity</Heading>,
      <div className={styles.container}>
        <div className={styles.activeUsers}>
          <h1 className={styles.events}>
            <div className={styles.dateRange}>{config.getLookbackAsPeriod().humanize()}</div>
            <Select options={OPTIONS} onChange={({ key }) => this._updateQuery(key)} />
          </h1>
          <Table
            columns={COLUMNS}
            data={activity} />
        </div>
      </div>
    );
  }
}
