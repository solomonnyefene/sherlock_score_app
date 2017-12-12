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
    type: 'bold',
    width: 300
  },
  {
    name: 'Active Users',
    width: 300
  },
  {
    name: 'Total Events',
    width: 300
  },
  {
    name: 'Times per user',
    width: 300
  },
  {
    name: 'Avg score of users',
    type: 'donut',
    width: 300
  }
]

const SEGMENTS = [
  [ 'Ran report', 88, 45, 5.6, 80 ],
  [ 'Saved report', 77, 22, 4.3, 44 ],
  [ 'Invited teammate', 55, 22, 6.8, 21 ],
  [ 'Exported report', 40, 22, 2.1, 44 ],
  [ 'Created campaign', 18, 22, 4.6, 44 ],
  [ 'Ran report 2', 88, 45, 5.6, 80 ],
  [ 'Saved report 2', 77, 22, 4.3, 44 ],
  [ 'Invited teammate 2', 55, 22, 6.8, 21 ],
  [ 'Exported report 2', 40, 22, 2.1, 44 ],
  [ 'Created campaign 2', 18, 22, 4.6, 44 ],
  [ 'Ran report 3', 88, 45, 5.6, 80 ],
  [ 'Saved report 3', 77, 22, 4.3, 44 ],
  [ 'Invited teammate 3', 55, 22, 6.8, 21 ],
  [ 'Exported report 3', 40, 22, 2.1, 44 ],
  [ 'Created campaign 3', 18, 22, 4.6, 44 ],
  [ 'Ran report 4', 88, 45, 5.6, 80 ],
  [ 'Saved report 4', 77, 22, 4.3, 44 ],
  [ 'Invited teammate 4', 55, 22, 6.8, 21 ],
  [ 'Exported report 4', 40, 22, 2.1, 44 ],
  [ 'Created campaign 4', 18, 22, 4.6, 44 ]
];


export default class Activity extends Component {
  _sort (index) {
    console.log('sorting: '+index);
  }

  _rowClick (rowIndex) {
    console.log('row click: '+rowIndex);
  }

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
