import React, { Component } from 'react';
import styles from './details.scss';
import { Link } from 'react-router-dom';
import classNames from 'classnames';

import Hero from 'components/hero';
import Donut from 'components/donut';

import Faker from 'faker';

import IdentityResult from 'components/identity_result';
import { numeric, percentage, round } from 'util/format';
import Percent from 'components/table/cells/percent'
import NumericalChangeIndicator from 'components/numerical_change_indicator';
import Table from 'components/km_table';
import QueryBox from 'views/query_boxes/query_box'

import queryMount from 'query/mount'
import { MOCK_PRODUCT_ID, MOCK_PRODUCT_CREDENTIALS } from 'config'

const mockProduct = {
  id: MOCK_PRODUCT_ID,
  getQueryAuth () {
    return `Basic ${MOCK_PRODUCT_CREDENTIALS}`
  },
  get (key) {
    return this[key]
  }
}

const SEGMENTS = [
  [ 'Ran report', 88, 45, 80 ],
  [ 'Saved report', 77, 22, 44 ],
  [ 'Invited teammate', 55, 22, 21 ],
  [ 'Exported report', 40, 22, 44 ],
  [ 'Created campaign', 18, 22, 44 ]
];

const GLOBAL_FILTER = {
  type: 'or',
  operands: [
    {
      type: 'event',
      event: 'ran report',
      date_range: {
        type: 'preset',
        preset: 'last_7_days'
      }
    }
  ]
}

const SCORE = {
  event_weights: [
    {
      weight: 1,
      filter: {
        type: 'event',
        event: 'ran report',
        date_range: {
          type: 'preset',
          preset: 'last_7_days'
        }
      }
    },
    {
      weight: 1,
      filter: {
        type: 'event',
        event: 'saved report',
        date_range: {
          type: 'preset',
          preset: 'last_7_days'
        }
      }
    },
    {
      weight: 1,
      filter: {
        type: 'event',
        event: 'team member added',
        date_range: {
          type: 'preset',
          preset: 'last_7_days'
        }
      }
    },
    {
      weight: 1,
      filter: {
        type: 'event',
        event: 'exported report',
        date_range: {
          type: 'preset',
          preset: 'last_7_days'
        }
      }
    }
  ],
  lookback: 604800000
}

const SCORE_BREAKDOWN = 'scoreBreakdown'
const peopleSearchQuery = id => ({
  params: {
    "type": "identity",
    "identity": id,
    "calculations": [
      {
        "type": "engagement_score",
        "subject": SCORE
      },
      {
        "type": "total_times_in_range",
        "label": "Ran Report",
        "subject": {
          "negate": false,
          "type": "event",
          "event": 'ran report',
          "date_range": {
            "type": "preset",
            preset: 'last_7_days'
          }
        }
      },
      {
        "type": "total_times_in_range",
        "label": "Saved Report",
        "subject": {
          "negate": false,
          "type": "event",
          "event": 'saved report',
          "date_range": {
            "type": "preset",
            preset: 'last_7_days'
          }
        }
      },
      {
        "type": "total_times_in_range",
        "label": "Team member added",
        "subject": {
          "negate": false,
          "type": "event",
          "event": 'team member added',
          "date_range": {
            "type": "preset",
            preset: 'last_7_days'
          }
        }
      },
      {
        "type": "total_times_in_range",
        "label": "Exported report",
        "subject": {
          "negate": false,
          "type": "event",
          "event": 'exported report',
          "date_range": {
            "type": "preset",
            preset: 'last_7_days'
          }
        }
      }
    ]
  }
})

const EVENT_NAMES = [
  'Ran Report',
  'Saved Report',
  'Team Member Added',
  'Exported Report'
]

const COLUMNS = [
  {
    field: 'event',
    label: 'Event',
    render: (_, columnIndex) => (
      EVENT_NAMES[columnIndex]
    )
  },
  {
    field: 'weight',
    label: 'Weight',
    numeric: true,
    formatter: numeric,
    render: () => 1
  },
  {
    field: 'total_events',
    label: 'Total Events',
    numeric: true,
    formatter: numeric,
    render: (eventCount) => eventCount
  },
  {
    field: 'percent_of_score',
    label: '% of Total Score',
    render: (eventCount) => {
      console.log(eventCount)
      const dec = ( eventCount * 1 ) / 651
      console.log(dec)
      const percentage = Math.trunc(dec * 100)
      return <Percent cellData={percentage} />
    }
  }
];

export default class PersonDetails extends Component {
  componentWillMount() {
    queryMount(SCORE_BREAKDOWN, 'people_search', mockProduct)
  }

  _renderTable ({ name, [name]: { results: { data } } }) {
    console.log(data)
    const [{
      columns: [ totalScore, ...events ],
      identity,
      __kmid
    }] = data

    return <Table columnDescriptors={COLUMNS} rows={events} />
  }

  render() {
    console.log(peopleSearchQuery('joe@lucidchart.com'))
    const {
      match: {
        params: { email }
      }
    } = this.props;

    const gender = ['men', 'women'][Math.floor(Math.random() * 2)];
    const profileInt = Math.floor(Math.random() * 75);
    const avatarUrl = `https://randomuser.me/api/portraits/${gender}/${profileInt}.jpg`;

    // .people is a duplicate of the table on the People tab. Should be a component.
    return (
      <div>
        <Hero header={Faker.name.findName()} subHeader={email} score={70} avatar={avatarUrl} />

        <div className={styles.container}>
          <div className={styles.stats}>
            <div className={styles.cell}>
              <h1>Segments</h1>
              <ul>
                <li>
                  <div className={styles.trait}>
                    <Link to="/segments">Engaged user</Link>
                  </div>
                </li>
              </ul>
            </div>

            <div className={styles.cell}>
              <h1>Traits</h1>
              <ul>
                <li>
                  <div className={styles.trait}>
                    Active users
                  </div>
                  <div className={styles.value}>
                    10
                  </div>
                </li>
                <li>
                  <div className={styles.trait}>
                    Avg score
                  </div>
                  <div className={styles.value}>
                    70 <Donut className={styles.donut} percent={70} radius={12} strokeWidth={6} showNum={false} />
                  </div>
                </li>
                <li>
                  <div className={styles.trait}>
                    Total users
                  </div>
                  <div className={styles.value}>
                    22
                  </div>
                </li>
                <li>
                  <div className={styles.trait}>
                    Created at
                  </div>
                  <div className={styles.value}>
                    2017-11-02
                  </div>
                </li>
              </ul>
            </div>
          </div>
          <div className={classNames(styles.people, styles.cell)}>
            <h1 className={ styles.breakdown }>Engagement score breakdown</h1>
            <QueryBox name={SCORE_BREAKDOWN} query={peopleSearchQuery('joe@lucidchart.com')} renderer={this._renderTable} />
          </div>
        </div>
      </div>
    )
  }
}
