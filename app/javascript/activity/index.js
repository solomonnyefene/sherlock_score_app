import React, { Component } from 'react';
import styles from './index.scss';
import { Link } from 'react-router-dom';
import classNames from 'classnames';

import Heading from 'components/layout/heading';
import Donut from 'components/donut';
import Table from 'components/table/simple';
import Select from 'components/select';

import Faker from 'faker';

const COLUMNS = [
  {
    name: 'Event',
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
    name: 'Avg score of users',
    type: 'donut'
  }
]

const SEGMENTS = [
  [ 'Ran report', 88, 45, 5.6, 80 ],
  [ 'Saved report', 77, 22, 4.3, 44 ],
  [ 'Invited teammate', 55, 22, 6.8, 21 ],
  [ 'Exported report', 40, 22, 2.1, 44 ],
  [ 'Created campaign', 18, 22, 4.6, 44 ]
];

export default class Activity extends Component {
  render() {
    return [
      <Heading>Activity</Heading>,
      <div className={ styles.container }>
        <div className={ styles.activeUsers }>
          <h1 className={ styles.events }>
            <div className={ styles.dateRange }>Last 30 days</div>
            <Select value="Scored events" options={['Scored events', 'Non-scored events', 'All events']} />
          </h1>
          <Table columns={COLUMNS} data={SEGMENTS} fixedColumn={true} />
        </div>
      </div>
    ]
  }
}
