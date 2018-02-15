import React, { Component } from 'react'
import PropTypes from 'prop-types'
import styles from './details.scss'
import { Link } from 'react-router-dom'
import classNames from 'classnames'
import Hero from 'components/hero'
import lookup from 'decorators/lookup'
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


@getScore({ loader: 'getting score' })
@lookup({ path: props => `/users/${props.match.params.userId}`, loader: <h1>Loading…</h1> })
export default class UserDetails extends Component {

  static propTypes = {
    score: PropTypes.object.isRequired,
    eventBreakdown: PropTypes.array,
    scoreOverTime: PropTypes.array,
    traits: PropTypes.array,
    lastExport: PropTypes.string
  };

  renderTable = () => {
    const { product, eventBreakdown } = this.props

    const rawScore = eventBreakdown.reduce((total, { event_count = 0, weight = 0 }) => {
      return total + (event_count * weight);
    }, 0);

    const columns = [
      {
        name: 'Event',
        render: ({ name }) => toCapitalizedWords(name)
      },
      {
        name: 'Total Events',
        render: ({ event_count }) => !event_count ? '-' : numeric(event_count)
      },
      {
        name: 'Weight',
        render: ({ weight }) => !weight ? '-' : numeric(weight)
      },
      {
        name: 'Total Weight',
        render: ({ event_count = 0, weight = 0 }) =>  (!event_count || !weight) ? '-' : numeric(event_count * weight)
      },
      {
        name: '% of Total Score',
        type: 'percent',
        render: ({ event_count = 0, weight = 0 }) => {
          return round(((event_count * weight) / (rawScore || 1)) * 100, 1);
        }
      }
    ]

    return <Table columns={columns} data={eventBreakdown} />
  }

  renderSegments = () => {
    const { scoreOverTime } = this.props;
    const { score = 0 } = findWhere(scoreOverTime, { days_ago: 0 }) || {};
    const segmentNumber = Math.ceil(score * keys(SEGMENT).length);
    const name = SEGMENT[segmentNumber];
    const link = `/segments/${segmentNumber}`;

    return <Link to={link}>{name}</Link>;
  }

  render() {
    const { score: scoreObject, scoreOverTime, traits, lastExport } = this.props
    const lookbackInDays = scoreObject.getConfig().getLookbackInDays()

    const day0 = scoreOverTime.find(s => s.days_ago === 0) || { days_ago: 0, score: 0 }
    const lastPeriod = scoreOverTime.find(s => s.days_ago === lookbackInDays) || { days_ago: lookbackInDays, score: 0 }

    const lastPeriodScore = round(lastPeriod.score * 100, 1)
    const score = round(day0.score * 100, 1)

    const change = score - lastPeriodScore
    const sign = Math.sign(change)
    const yugeChange = Math.abs(change) > 25
    const indicator = yugeChange ? (!!sign ? '🔥' : '❄️') : ''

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

    return (
      <div>

        <Hero lastExport={lastExport} scoreOverTime={scoreOverTime} email={email} header={email} subHeader={name} score={score} scoreEmoji={indicator} showAvatar={true} />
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
