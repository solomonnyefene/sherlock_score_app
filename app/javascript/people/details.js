import React, { Component } from 'react'
import styles from './details.scss'
import { Link } from 'react-router-dom'
import classNames from 'classnames'
import Hero from 'components/hero'
import Faker from 'faker'

import { numeric, percentage, round } from 'util/format'
import ProgressBar from 'components/progress_bar'
import Table from 'components/km_table'
import QueryBox from 'views/query_boxes/query_box'
import { sortBy, object, pairs, zip } from 'underscore'

import Scores from 'collections/scores'
import Score from 'models/score'
import getEvents from 'components/decorators/get_events'
import getScore from 'components/decorators/get_score'
import queryMount from 'query/mount'
import { toCapitalizedWords } from 'util/casing'
import qs from 'qs'

const getBreakdownDescriptors = product => ([
  {
    field: 'event',
    label: 'Event',
    render: ({ id }) => toCapitalizedWords(product.findEventByIndex(id).get('name'))
  },
  {
    field: 'weight',
    label: 'Weight',
    numeric: true,
    formatter: numeric,
    render: ({ weight }) => weight
  },
  {
    field: 'total',
    label: 'Total Events',
    numeric: true,
    formatter: numeric,
    render: ({ totalCount }) => totalCount
  },
  {
    field: 'total',
    label: 'Total Score',
    numeric: true,
    formatter: numeric,
    render: ({ totalRawScore }) => totalRawScore
  },
  {
    field: 'total',
    label: '% of Total Score',
    numeric: true,
    formatter: percentage,
    render: ({ total = 0, weight = 0 }) => {
      return 0
    }
  }
])

@getEvents({ loader: 'Loading events...' })
@getScore({ loader: 'Loading score...' })
export default class PersonDetails extends Component {
  state = {
    event_breakdown: [],
    score_over_time: [],
    traits: []
  }

  componentWillMount () {
    const { match: { params: { email } } } = this.props
    let token = document.querySelector('[name=csrf-token]').getAttribute('content');

    const { id } = qs.parse(location.search.substr(1))
    const queryString = qs.stringify({
      email,
      user_id: id
    })

    fetch(`/scores/1/person?${ queryString }`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-CSRF-Token': token
      },
      credentials: 'same-origin'
    })
    .then(results => results.json())
    .then(this.handleQueryResult);
  }

  handleQueryResult = ({ data: { event_breakdown, score_over_time, traits } }) => {
    this.setState({ event_breakdown, score_over_time, traits });
  }

  _renderTable ({ name, [name]: { results: { data } } }) {
    const rows = format(this.props.score.getConfig(), data);


    return (
      <div>
        <Table columnDescriptors={BREAKDOWN_DESCRIPTORS} rows={rows} />
      </div>
    )
  }

  render() {
    const { event_breakdown, score_over_time, traits } = this.state
    const { product, match: { params: { email } } } = this.props

    const day0 = score_over_time.find(s => s.day === 0)
    const score = Math.round((day0 ? day0.score : 0) * 100)

    const listItems = traits.map(({ name, firstValue, lastValue }) => (
      <li>
        <div className={styles.trait}>
          { name }
        </div>
        <div className={styles.value}>
          { lastValue }
        </div>
      </li>
    ))

    const gender = ['men', 'women'][Math.floor(Math.random() * 2)]
    const profileInt = Math.floor(Math.random() * 75)
    const avatarUrl = `https://randomuser.me/api/portraits/${gender}/${profileInt}.jpg`

    return (
      <div>

        <Hero header={email} subHeader={email} score={score} avatar={avatarUrl} />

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
                { listItems }
              </ul>
            </div>
          </div>
          <div className={classNames(styles.people, styles.cell)}>
            <h1 className={ styles.breakdown }>Engagement score breakdown</h1>
            <div>
              <Table columnDescriptors={getBreakdownDescriptors(product)} rows={event_breakdown} />
            </div>
          </div>
        </div>
      </div>
    )
  }
}
