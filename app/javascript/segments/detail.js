import React, { Component } from 'react'
import { Link } from 'react-router-dom'
import styles from './detail.scss'

import Heading from 'components/layout/heading'
import FixedColumnTable from 'components/table/fixed_column_table'

import Faker from 'faker'

import { runQuery, queryCompleted, queryErrored, queryProgress } from 'query/component_interface'
import QueryBox from 'views/query_boxes/query_box'

import queryMount from 'query/mount'
import Scores from 'collections/scores'
import getScore from 'components/decorators/get_score'

import { toCapitalizedWords } from 'util/casing'

const DEFAULT_CONFIG = {
  event_weights: [],
  lookback: 2592000000
}

const QUANTILE_NAMES = [
  'Highly Engaged',
  'Engaged',
  'Passive',
  'Unengaged',
  'In Danger',
].reverse()

const NUM_QUANTILES = 5
const QUANTILES = 'quantiles'
const ACTIVE_USERS_BY_QUANTILE = 'activeUserByQuantile'

const quantilesQuery = ({ scoreConfig }) => ({
  params: {
    quantiles: NUM_QUANTILES,
    global_filter: {
      type: 'or',
      operands: scoreConfig.getFilters().map(filter => {
        const json = filter.toJSON();
        json.date_range = scoreConfig.getLookbackAsPeriodJSON();

        return json;
      })
    },
    score: scoreConfig.toJSON()
  },
  options: {
    sort: null,
    order: null,
    limit: 1000
  }
})

const activeUsersByQuantileQuery = ({ scoreConfig, quantileRangeMin, quantileRangeMax })  => ({
  "params": {
    type: 'group',
    filter: {
      type: 'and',
      operands: [
        {
          "type": "engagement_score",
          "score": scoreConfig.toJSON(),
          "comparison_mode": "in_range",
          "comparison_range_min": quantileRangeMin,
          "comparison_range_max": quantileRangeMax,
        },
        {
          type: 'or',
          operands: scoreConfig.getFilters().map(filter => {
            const json = filter.toJSON();
            json.date_range = scoreConfig.getLookbackAsPeriodJSON();

            return json;
          })
        }
      ]
    },
    "calculations": [
      {
        "type": "engagement_score",
        "subject": scoreConfig.toJSON()
      },
      ...scoreConfig.getEvents().map(event => ({
        "type": "total_times_in_range",
        "subject": {
          "type": "event",
          "event": event.getIndex(),
          "date_range": scoreConfig.getLookbackAsPeriodJSON()
        }
      }))
    ]
  },
  options: {
    limit: 1000
  }
})

@getScore({ loader: 'Loading score...' })
class SegmentsDetail extends Component {
  constructor(props) {
    super(props)

    this._renderTable = this._renderTable.bind(this)
    this._renderPeopleQueryBox = this._renderPeopleQueryBox.bind(this)
  }

  componentWillMount() {
    const { product } = this.props

    queryMount(QUANTILES, 'score_quantiles', product)
    queryMount(ACTIVE_USERS_BY_QUANTILE, 'people_search', product)
  }

  _renderTable ({ name, [name]: { results: { data } } }) {
    const { score } = this.props
    const { match: { params: { quantile: quantileString } } } = this.props

    const quantile = parseInt(quantileString)
    const quantileName = QUANTILE_NAMES[quantile - 1]

    const COLUMNS = [
      {
        name: 'Identity',
        type: 'identity'
      },
      {
        name: 'Score',
        type: 'donut'
      },
      ...score.getConfig().getEvents().map(e => ({
        name: toCapitalizedWords(e.get('name'))
      }))
    ]

    return [
      <h1 className={ styles.count }>{ data.length } { quantileName } Active Users</h1>,
      <FixedColumnTable data={data} columns={COLUMNS} />
    ]
  }

  _renderPeopleQueryBox({ name, [name]: { results: { data: [{ quantile_ranges }] } } }) {
    const { score, match: { params: { quantile: quantileString } } } = this.props

    const quantile = parseInt(quantileString)

    const [ quantileRangeMin, quantileRangeMax ] = quantile_ranges[quantile - 1]
    const query = activeUsersByQuantileQuery({
      quantileRangeMin: Math.trunc(quantileRangeMin),
      quantileRangeMax: Math.trunc(quantileRangeMax),
      scoreConfig: score.getConfig()
    })

    return <QueryBox name={ACTIVE_USERS_BY_QUANTILE} query={query} renderer={this._renderTable} />
  }

  render() {
    const { score, match: { params: { quantile } } } = this.props
    const quantileName = QUANTILE_NAMES[quantile - 1]

    if (!score) {
      return 'Loading...'
    }

    return (
      <div>
        <Heading><Link to="/segments">Segments</Link> / { quantileName }</Heading>
        <div className={ styles.content }>
          <div className={ styles.card }>
            <QueryBox name={QUANTILES} query={quantilesQuery({ scoreConfig: score.getConfig() })} renderer={this._renderPeopleQueryBox} />
          </div>
        </div>
      </div>
    )
  }
}

export default SegmentsDetail
