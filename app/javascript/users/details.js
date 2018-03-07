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

const TRAITS = {
  city: {
    name: 'City',
    primary: true
  },
  region: {
    name: 'Region',
    primary: true
  },
  country: {
    name: 'Country',
    primary: true
  },
  browser: {
    name: 'Browser',
    primary: true
  },
  operating_system: {
    name: 'OS',
    primary: true
  },
  device_type: {
    name: 'Device',
    primary: true
  },
  campaign_medium: {
    name: 'Campaign'
  },
  campaign_name: {
    name: 'Campaign name'
  },
  site_referrer: {
    name: 'Referrer'
  },
  url: {
    name: 'URL'
  },
  channel: {
    name: 'Channel'
  },
  channel_source: {
    name: 'Channel source'
  },
  device_category: {
    name: 'Device category'
  },
  screen_resolution: {
    name: 'Screen size'
  },
  operating_system_version: {
    name: 'OS version'
  },
  continent: {
    name: 'Continent'
  },
  email: {
    name: 'Email'
  },
  customer_id: {
    name: 'Customer ID'
  }
}


@getScore({ loader: 'getting score' })
@lookup({
  id: 'person',
  path: ({ score, match }) => `/scores/${score.id}/users/${match.params.userId}`,
  loader: <h1>Loading…</h1>
})
export default class UserDetails extends Component {
  state = {
    expandTraits: false
  };

  static propTypes = {
    score: PropTypes.object.isRequired,
    eventBreakdown: PropTypes.array,
    scoreOverTime: PropTypes.array,
    traits: PropTypes.array,
    lastExport: PropTypes.string
  };

  renderTable = () => {
    const { product, person } = this.props
    const { data: { eventBreakdown } } = person

    const rawScore = eventBreakdown.reduce((total, { event_count = 0, weight = 0 }) => {
      return total + (event_count * weight);
    }, 0);

    const columns = [
      {
        name: 'Event',
        render: ({ name }) => toCapitalizedWords(name)
      },
      {
        name: 'Times',
        type: 'number',
        width: 90,
        render: ({ event_count }) => numeric(event_count)
      },
      {
        name: 'Weight',
        type: 'number',
        width: 70,
        render: ({ weight }) => numeric(weight)
      },
      {
        name: 'Total Weight',
        type: 'number',
        width: 110,
        render: ({ event_count = 0, weight = 0 }) => numeric(event_count * weight)
      },
      {
        name: '% of Total Score',
        type: 'percent',
        width: 140,
        render: ({ event_count = 0, weight = 0 }) => {
          return round(((event_count * weight) / (rawScore || 1)) * 100, 1);
        }
      }
    ]

    return <Table columns={columns} data={eventBreakdown} />
  }

  renderSegments = () => {
    const { scoreOverTime } = this.props.person.data;
    const { score = 0 } = findWhere(scoreOverTime, { days_ago: 0 }) || {};
    const segmentNumber = Math.ceil(score * keys(SEGMENT).length);
    const name = SEGMENT[segmentNumber];
    const link = `/segments/${segmentNumber}`;

    return <Link to={link}>{name}</Link>;
  }

  traitList = list => {
    const listItems = list.map(({ name, firstValue, lastValue }) => (
      <li key={name}>
        <div title={name} className={styles.trait}>{TRAITS[name].name}</div>
        <div title={lastValue} className={styles.value}>{lastValue}</div>
      </li>
    ));

    return (
      <div>
        {listItems}
      </div>
    );
  }

  renderSecondaryTraits = traits => {
    const { expandTraits } = this.state;

    return (
      <div>
        {!expandTraits && (
          <div className={styles.showTraits}>
            <button
              onClick={() => this.setState({ expandTraits: true })}
            >
              show more
            </button>
          </div>
        )}

        {expandTraits && (
          <div>
            { this.traitList(traits) }
          </div>
        )}
      </div>
    )
  }

  render() {
    const { score: scoreObject, person } = this.props
    const { scoreOverTime, traits, lastExport } = person.data
    const lookbackInDays = scoreObject.getConfig().getLookbackInDays()

    const day0 = scoreOverTime.find(s => s.days_ago === 0) || { days_ago: 0, score: 0 }
    const lastPeriod = scoreOverTime.find(s => s.days_ago === lookbackInDays) || { days_ago: lookbackInDays, score: 0 }

    const lastPeriodScore = round(lastPeriod.score * 100, 1)
    const score = round(day0.score * 100, 1)

    const change = score - lastPeriodScore
    const yugeChange = Math.abs(change) > 25
    const indicator = yugeChange ? ((change > 0) ? '🔥' : '❄️') : ''

    const emailTrait = findWhere(traits, { name: 'email' }) || {};
    const nameTrait = findWhere(traits, { name: 'name' }) || {};
    const email = emailTrait.lastValue || '';
    const name = nameTrait.lastValue || email;

    const topTraits = traits.filter(trait => TRAITS[trait.name] && TRAITS[trait.name].primary);
    const secondaryTraits = traits.filter(trait => TRAITS[trait.name] && !TRAITS[trait.name].primary);

    return (
      <div>

        <Hero lastExport={lastExport} scoreOverTime={scoreOverTime} email={email} header={email} subHeader={name} score={score} scoreEmoji={indicator} showAvatar={true} />
        <div className={styles.container}>
          <div className={styles.stats}>
            <div className={styles.cell}>
              <h1>Segments</h1>
              <ul className={styles.segments}>
                <li>
                  { this.renderSegments() }
                </li>
              </ul>
            </div>

            <div className={styles.cell}>
              <h1>Traits</h1>
              <ul>
                { this.traitList(topTraits) }
                { this.renderSecondaryTraits(secondaryTraits) }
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
