import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { Link } from 'react-router-dom';
import Table from 'components/table/simple';
import { round, numeric, titleize } from 'util/format';

import styles from 'features/dashboard/components/event_breakdown.module.scss';

class EventBreakdown extends Component {
  static propTypes = {
    events: PropTypes.array.isRequired,
    eventPath: PropTypes.func.isRequired
  };

  render() {
    const { events, eventPath } = this.props;
    const columns = [
      {
        id: 'name',
        name: 'Event Name',
        render: ({ id, name }) => (
          <Link to={eventPath(id)}>{titleize(name)}</Link>
        )
      },
      {
        id: 'counts',
        name: 'Total Events',
        render: ({ counts }) => numeric(counts)
      },
      {
        id: 'weight',
        name: 'Weight',
        render: ({ weight }) => weight
      },
      {
        id: 'event_score',
        name: 'Total Weight',
        render: datum => numeric(round(datum.event_score, 1))
      },
      {
        id: 'percentage_of_total_score',
        name: '% of Total Score',
        render: datum => `${round(datum.percentage_of_total_score, 1)}%`
      }
    ];

    return (
      <div className={styles.container}>
        <h1 className={styles.header}>Engagement score breakdown</h1>
        <Table loaderRowCount={5} data={events} columns={columns} />
      </div>
    );
  }
}

export default EventBreakdown;
