import React, { Component } from 'react'
import PropTypes from 'prop-types'
import styles from './details.scss'
import { Link } from 'react-router-dom'
import classNames from 'classnames'
import Hero from 'components/hero'
import getScore from 'components/decorators/get_score'
import Table from 'components/table/simple'
import getEvents from 'components/decorators/get_events'
import { toCapitalizedWords } from 'util/casing'
import { get } from 'util/request_helpers'
import { numeric, round, humanize, titleize } from 'util/format'
import { findWhere, keys } from 'underscore'

const SEGMENT = {
  1: 'Least Engaged',
  2: 'Passive',
  3: 'Engaged',
  4: 'Most Engaged'
}

@getScore({ loader: <h1>Loading…</h1> })
export default class UserDetails extends Component {
  state = {
    event_breakdown: [],
    score_over_time: [],
    traits: [],
    last_export: null
  };

  static propTypes = {
    score: PropTypes.object.isRequired
  };

  componentWillMount () {
    const { score } = this.props;
    const { match: { params: { userId } } } = this.props
    const url = `/scores/${score.id}/users/${userId}`;

    get(url, ({ event_breakdown, score_over_time, traits, last_export }) => (
      this.setState({ event_breakdown, score_over_time, traits, last_export })
    ));
  }

  renderTable = () => {
    const { event_breakdown } = this.state
    const { product } = this.props

    const rawScore = event_breakdown.reduce((total, { event_count = 0, weight = 0 }) => {
      return total + (event_count * weight);
    }, 0);

    const columns = [
      {
        name: 'Event',
        render: ({ name }) => toCapitalizedWords(name)
      },
      {
        name: 'Total Events',
        render: ({ event_count }) => numeric(event_count)
      },
      {
        name: 'Weight',
        render: ({ weight }) => numeric(weight)
      },
      {
        name: 'Total Weight',
        render: ({ event_count = 0, weight = 0 }) => numeric(event_count * weight)
      },
      {
        name: '% of Total Score',
        type: 'percent',
        render: ({ event_count = 0, weight = 0 }) => {
          return round(((event_count * weight) / (rawScore || 1)) * 100, 1);
        }
      }
    ]

    return <Table columns={columns} data={event_breakdown} />
  }

  renderSegments = () => {
    const { score_over_time } = this.state;
    const { score = 0 } = findWhere(score_over_time, { days_ago: 0 }) || {};
    const segmentNumber = Math.ceil(score * keys(SEGMENT).length);
    const name = SEGMENT[segmentNumber];
    const link = `/segments/${segmentNumber}`;

    return <Link to={link}>{name}</Link>;
  }

  render() {
    const { score_over_time, traits, lastExport } = this.state

    const day0 = score_over_time.find(s => s.days_ago === 0)
    const score = Math.round((day0 ? day0.score : 0) * 100)

    const emailTrait = findWhere(traits, { name: 'email' }) || {};
    const nameTrait = findWhere(traits, { name: 'name' }) || {};
    const email = emailTrait.lastValue || '';
    const name = nameTrait.lastValue || email;

    const listItems = traits.map(({ name, firstValue, lastValue }) => (
      <li key={name}>
        <div title={name} className={styles.trait}>{titleize(humanize(name))}</div>
        <div title={lastValue} className={styles.value}>{lastValue}</div>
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
