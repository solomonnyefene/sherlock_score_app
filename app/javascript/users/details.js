import React, { Component } from 'react'
import styles from './details.scss'
import { Link } from 'react-router-dom'
import classNames from 'classnames'
import Hero from 'components/hero'

import Table from 'components/table/simple'
import getEvents from 'components/decorators/get_events'
import { toCapitalizedWords } from 'util/casing'
import { round } from 'util/format'

@getEvents({ loader: 'Loading events...' })
export default class UserDetails extends Component {
  state = {
    event_breakdown: [],
    score_over_time: [],
    traits: []
  }

  componentWillMount () {
    const { match: { params: { userId } } } = this.props
    let token = document.querySelector('[name=csrf-token]').getAttribute('content');

    fetch(`/scores/1/person/${ userId }`, {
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

  renderTable = () => {
    const { score_over_time, event_breakdown } = this.state
    const { product } = this.props

    const rawScore = event_breakdown.reduce((total, event) => total + event.totalRawScore, 0)

    const columns = [
      {
        name: 'Event',
        render: ({ id }) => toCapitalizedWords(product.findEventByIndex(id).get('name'))
      },
      {
        name: 'Total Events',
        render: ({ totalCount }) => totalCount
      },
      {
        name: 'Weight',
        render: ({ weight }) => weight
      },
      {
        name: 'Total Score',
        render: ({ totalRawScore }) => totalRawScore
      },
      {
        name: '% of Total Score',
        type: 'percent',
        render: ({ totalRawScore }) => round((totalRawScore / rawScore) * 100, 1)
      }
    ]

    return <Table columns={columns} data={event_breakdown} />
  }

  renderSegments = () => {
    const { score_over_time } = this.state
    const day0 = score_over_time.find(s => s.day === 0)
    const score = Math.round((day0 ? day0.score : 0) * 100)

    let link =  '/segments'
    let name
    if(75 <= score && score <= 100) {
      name = 'Most Engaged'
      link =  '/segments/4'
    } else if (50 <= score && score <= 74) {
      name = 'Engaged'
      link =  '/segments/3'
    } else if (25 <= score && score <= 49) {
      name = 'Passive'
      link =  '/segments/2'
    } else {
      name = 'Least Engaged'
      link =  '/segments/1'
    }

    return <Link to={link}>{ name }</Link>
  }

  render() {
    const { event_breakdown, score_over_time, traits } = this.state

    const day0 = score_over_time.find(s => s.days_ago === 0)
    const score = Math.round((day0 ? day0.score : 0) * 100)

    const emailTrait= traits.find(t => t.name === 'Email')
    const nameTrait = traits.find(t => t.name === 'Name')
    const email = emailTrait ? emailTrait.lastValue : ''
    const name = nameTrait ? nameTrait.lastValue : email

    const listItems = traits.map(({ name, firstValue, lastValue }) => (
      <li>
        <div title={name} className={styles.trait}>
          { name }
        </div>
        <div title={lastValue} className={styles.value}>
          { lastValue }
        </div>
      </li>
    ))

    const gender = ['men', 'women'][Math.floor(Math.random() * 2)]
    const profileInt = Math.floor(Math.random() * 75)
    const avatarUrl = `https://randomuser.me/api/portraits/${gender}/${profileInt}.jpg`

    return (
      <div>

        <Hero scoreOverTime={score_over_time} header={email} subHeader={name} score={score} avatar={avatarUrl} />
        <div className={styles.container}>
          <div className={styles.stats}>
            <div className={styles.cell}>
              <h1>Segments</h1>
              <ul>
                <li>
                  <div className={styles.trait}>
                    { this.renderSegments() }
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
              { this.renderTable() }
            </div>
          </div>
        </div>
      </div>
    )
  }
}
