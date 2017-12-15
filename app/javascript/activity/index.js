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

const OPTIONS = [
  { name: 'Scored events', key: 'scored' },
  { name: 'Non-scored events', key: 'unscored' },
  { name: 'All events', key: 'all' }
];

const getColumnDescriptors = events => {
  return [
    {
      field: 'event',
      label: 'Event',
      render ({ index }) {
        return titleize(events[index].getName());
      }
    },
    {
      field: 'num_people',
      label: 'Active Users',
      numeric: true,
      formatter: numeric,
      render ({ num_people }) {
        return numeric(num_people.total);
      }
    },
    {
      field: 'num_times',
      label: 'Total Events',
      numeric: true,
      formatter: numeric,
      render ({ num_times }) {
        return numeric(num_times.total);
      }
    },
    {
      field: 'avg_times',
      label: 'Times per user',
      numeric: true,
      formatter: numeric,
      render ({ num_times, num_people }) {
        return numeric(ratio(num_times.total, num_people.total));
      }
    },
    {
      field: 'avg_score',
      label: 'Avg score of users',
      numeric: true,
      formatter: numeric,
      render ({ average_per_person }) {
        return numeric(round(average_per_person.total));
      }
    }
  ];
};

const getQuery = (events = [], period) => {
  const conditions = events.map(event => ({
    type: 'event',
    event: event.get('index'),
    negate: false,
    date_range: period
  }))

  return {
    params: {
      conditions,
      segments: []
    }
  };
};

@getScore({ loader: 'Loading score...' })
export default class Activity extends Component {
  state = {
    query: 'scored'
  };

  static propTypes = {
    score: PropTypes.object.isRequired,
    product: PropTypes.object.isRequired,
    events: PropTypes.object.isRequired
  };

  componentWillMount () {
    const { product } = this.props;

    queryMount('scored', 'activity', product);
    queryMount('unscored', 'activity', product);
    queryMount('all', 'activity', product);
  }

  componentDidMount () {
    const { query } = this.state;

    this._issueQuery(query);
  }

  _issueQuery (query) {
    const { score } = this.props;
    const period = score.getConfig().getLookbackAsPeriodJSON();

    runQuery(query, getQuery(this._getEvents(query), period));
  }

  _getEvents (query) {
    const { score, events } = this.props;
    const config = score.getConfig();

    switch (query) {
      case 'scored': return config.getEvents();
      case 'unscored': return difference(config.getEvents(), events.models);
      case 'all': return events.models;
    }
  }

  _updateQuery (query) {
    this._issueQuery(query);
    this.setState({ query });
  }

  render() {
    const { score } = this.props;
    const { query } = this.state;
    const config = score.getConfig();

    return (
      <Heading>Activity</Heading>,
      <div className={styles.container}>
        <div className={styles.activeUsers}>
          <h1 className={styles.events}>
            <div className={styles.dateRange}>{config.getLookbackAsPeriod().humanize()}</div>
            <Select options={OPTIONS} onChange={({ key }) => this._updateQuery(key)} />
          </h1>
          <TableWithQuery
            name={query}
            columnDescriptors={getColumnDescriptors(this._getEvents(query))}
            autoRun={false}
          />
        </div>
      </div>
    );
  }
}
