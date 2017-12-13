import React, { Component } from 'react';
import styles from './index.scss';

import Table from 'components/table/simple';
import Heading from 'components/layout/heading';

import Faker from 'faker';

import QueryBox from 'views/query_boxes/query_box';

import queryMount from 'query/mount';
import { MOCK_PRODUCT_ID, MOCK_PRODUCT_CREDENTIALS } from 'config';

const mockProduct = {
  id: MOCK_PRODUCT_ID,
  getQueryAuth () {
    return `Basic ${MOCK_PRODUCT_CREDENTIALS}`;
  },
  get (key) {
    return this[key];
  }
};

const ACTIVE_USERS = 'activeUsers';

const query = {
  "params": {
    "type": "group",
    "filter": {
      "type": "and",
      "operands": [
        {
          "type": "event",
          "negate": false,
          "event": 832,
          "frequency_occurrence": "at_least",
          "frequency_value": 1
        }
      ],
      "date_range": {
        "date_range_id": "last_7_days"
      }
    },
    "calculations": [
      {
        "type": "engagement_score",
        "subject": {
          "event_weights": [
            {
              "weight": 1,
              "filter": {
                "type": "event",
                "event": 832
              }
            },
            {
              "weight": 1,
              "filter": {
                "type": "event",
                "event": 3765
              }
            },
            {
              "weight": 1,
              "filter": {
                "type": "event",
                "event": 3499
              }
            },
            {
              "weight": 1,
              "filter": {
                "type": "event",
                "event": 3500
              }
            },
            {
              "weight": 1,
              "filter": {
                "type": "event",
                "event": 3495
              }
            },
            {
              "weight": 1,
              "filter": {
                "type": "event",
                "event": 3501
              }
            },
            {
              "weight": 1,
              "filter": {
                "type": "event",
                "event": 3360
              }
            },
            {
              "weight": 1,
              "filter": {
                "type": "event",
                "event": 3845
              }
            }
          ],
          "lookback": 604800000
        }
      },
      {
        "type": "total_times_in_range",
        "subject": {
          "type": "event",
          "event": 832,
          "negate": false,
          "frequency_occurrence": "at_least",
          "frequency_value": 1,
          "date_range": {
            "date_range_id": "last_7_days"
          }
        }
      },
      {
        "type": "total_times_in_range",
        "subject": {
          "type": "event",
          "event": 3765,
          "negate": false,
          "frequency_occurrence": "at_least",
          "frequency_value": 1,
          "date_range": {
            "date_range_id": "last_7_days"
          }
        }
      },
      {
        "type": "total_times_in_range",
        "subject": {
          "type": "event",
          "event": 3499,
          "negate": false,
          "frequency_occurrence": "at_least",
          "frequency_value": 1,
          "date_range": {
            "date_range_id": "last_7_days"
          }
        }
      },
      {
        "type": "total_times_in_range",
        "subject": {
          "type": "event",
          "event": 3500,
          "negate": false,
          "frequency_occurrence": "at_least",
          "frequency_value": 1,
          "date_range": {
            "date_range_id": "last_7_days"
          }
        }
      },
      {
        "type": "total_times_in_range",
        "subject": {
          "type": "event",
          "event": 3495,
          "negate": false,
          "frequency_occurrence": "at_least",
          "frequency_value": 1,
          "date_range": {
            "date_range_id": "last_7_days"
          }
        }
      },
      {
        "type": "total_times_in_range",
        "subject": {
          "type": "event",
          "event": 3501,
          "negate": false,
          "frequency_occurrence": "at_least",
          "frequency_value": 1,
          "date_range": {
            "date_range_id": "last_7_days"
          }
        }
      },
      {
        "type": "total_times_in_range",
        "subject": {
          "type": "event",
          "event": 3360,
          "negate": false,
          "frequency_occurrence": "at_least",
          "frequency_value": 1,
          "date_range": {
            "date_range_id": "last_7_days"
          }
        }
      },
      {
        "type": "total_times_in_range",
        "subject": {
          "type": "event",
          "event": 3845,
          "negate": false,
          "frequency_occurrence": "at_least",
          "frequency_value": 1,
          "date_range": {
            "date_range_id": "last_7_days"
          }
        }
      }
    ]
  }
}

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 400
  },
  {
    name: 'Score',
    type: 'donut'
  },
  {
    name: 'Ab test report'
  },
  {
    name: 'Activity report'
  },
  {
    name: 'Cohort report'
  },
  {
    name: 'Funnel report'
  },
  {
    name: 'Metric over time'
  },
  {
    name: 'Metric segmentation table'
  },
  {
    name: 'People'
  }
];

export default class People extends Component {
  componentWillMount () {
    queryMount(ACTIVE_USERS, 'people_search', mockProduct);
  }

  _renderTable ({ name, [name]: { results: { data } } }) {
    const tableData = data.map(r => [r.identity, ...r.columns]);

    return (
      <Table data={tableData} columns={COLUMNS} fixedColumn={true} />
    );
  }

  render() {
    return [
      <Heading>People</Heading>,
      <div className={ styles.container }>
        <div className={ styles.activeUsers }>
          <h1 className={ styles.count }>1337 Active Users</h1>
          <QueryBox name={ACTIVE_USERS} query={query} renderer={this._renderTable} />
        </div>
      </div>
    ]
  }
}
