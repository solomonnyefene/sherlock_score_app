import React, { Component } from 'react'
import { Link } from 'react-router-dom'
import styles from './detail.scss'

import Heading from 'components/layout/heading'
import FixedColumnTable from 'components/table/fixed_column_table'

import Faker from 'faker'

import { runQuery, queryCompleted, queryErrored, queryProgress } from 'query/component_interface'
import QueryBox from 'views/query_boxes/query_box'

import queryMount from 'query/mount'
import { MOCK_PRODUCT_ID, MOCK_PRODUCT_CREDENTIALS } from 'config'

const QUANTILE_NAMES = [
  'Highly Engaged',
  'Engaged',
  'Passive',
  'Unengaged',
  'In Danger',
].reverse()

const mockProduct = {
  id: MOCK_PRODUCT_ID,
  getQueryAuth () {
    return `Basic ${MOCK_PRODUCT_CREDENTIALS}`
  },
  get (key) {
    return this[key]
  }
}

const NUM_QUANTILES = 5
const QUANTILES = 'quantiles'
const ACTIVE_USERS_BY_QUANTILE = 'activeUserByQuantile'

const quantilesQuery = {
  params: {
    quantiles: NUM_QUANTILES,
    global_filter: {
      type: 'or',
      operands: [
        {
          type: 'event',
          event: 'ran report',
          date_range: {
            type: 'preset',
            preset: 'last_30_days'
          }
        }
      ]
    },
    score: {
      event_weights: [
        {
          weight: 1,
          filter: {
            type: 'event',
            event: 'ran report',
            date_range: {
              type: 'preset',
              preset: 'last_30_days'
            }
          }
        }
      ],
      lookback: 604800000
    }
  },
  options: {
    sort: null,
    order: null,
    limit: 1000
  }
}

const activeUsersByQuantileQuery = ({ quantileRangeMin, quantileRangeMax })  => ({
  "params": {
    "type": "group",
    "filter": {
      "type": "and",
      "operands": [
        {
          type: 'event',
          event: 'ran report',
          date_range: {
            type: 'preset',
            preset: 'last_30_days'
          }
        },
        {
          "type": "engagement_score",
          "score": {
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
          },
          "comparison_mode": "in_range",
          "comparison_range_min": quantileRangeMin,
          "comparison_range_max": quantileRangeMax
        },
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
})

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity'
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

class SegmentsDetail extends Component {
  constructor(props) {
    super(props)

    this._renderTable = this._renderTable.bind(this)
    this._renderPeopleQueryBox = this._renderPeopleQueryBox.bind(this)
  }

  componentWillMount() {
    queryMount(QUANTILES, 'score_quantiles', mockProduct)
    queryMount(ACTIVE_USERS_BY_QUANTILE, 'people_search', mockProduct)
  }

  _renderTable ({ name, [name]: { results: { data } } }) {
    const { match: { params: { quantile: quantileString } } } = this.props

    const quantile = parseInt(quantileString)
    const quantileName = QUANTILE_NAMES[quantile - 1]

    return [
      <h1 className={ styles.count }>{ data.length } { quantileName } Active Users</h1>,
      <FixedColumnTable data={data} columns={COLUMNS} />
    ]
  }

  _renderPeopleQueryBox({ name, [name]: { results: { data: [{ quantile_ranges }] } } }) {
    const { match: { params: { quantile: quantileString } } } = this.props

    const quantile = parseInt(quantileString)

    const [ quantileRangeMin, quantileRangeMax ] = quantile_ranges[quantile - 1]
    const query = activeUsersByQuantileQuery({ quantileRangeMin, quantileRangeMax })

    return <QueryBox name={ACTIVE_USERS_BY_QUANTILE} query={query} renderer={this._renderTable} />
  }

  render() {
    const { match: { params: { quantile } } } = this.props
    const quantileName = QUANTILE_NAMES[quantile - 1]

    return (
      <div>
        <Heading><Link to="/segments">Segments</Link> / { quantileName }</Heading>
        <div className={ styles.content }>
          <div className={ styles.card }>
            <QueryBox name={QUANTILES} query={quantilesQuery} renderer={this._renderPeopleQueryBox} />
          </div>
        </div>
      </div>
    )
  }
}

export default SegmentsDetail
