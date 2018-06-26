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
import Select from 'components/km_select';

const LOOKBACK_OPTIONS = [
  { name: 'Yesterday', key: 1 },
  { name: 'Last 7 days', key: 7 },
  { name: 'Last 30 days', key: 30 },
  { name: 'Last 90 days', key: 90 },
]

const LOADER_COLUMNS = [
  {
    id: 'name',
    name: 'Event'
  },
  {
    id: 'event_count',
    name: 'Times',
    type: 'number',
    width: 90
  },
  {
    id: 'weight',
    name: 'Weight',
    type: 'number',
    width: 70
  },
  {
    name: 'Total Weight',
    type: 'number',
    width: 110
  },
  {
    name: '% of Total Score',
    type: 'percent',
    width: 140
  }
]


const COLUMNS = rawScore => ([
  {
    id: 'name',
    name: 'Event',
    render: ({ name }) => toCapitalizedWords(name)
  },
  {
    id: 'event_count',
    name: 'Times',
    type: 'number',
    width: 90,
    render: ({ event_count }) => numeric(event_count)
  },
  {
    id: 'weight',
    name: 'Weight',
    type: 'number',
    width: 70,
    render: ({ weight }) => numeric(weight)
  },
  {
    id: 'total_weight',
    name: 'Total Weight',
    type: 'number',
    width: 110,
    render: ({ total_weight }) => numeric(total_weight)
  },
  {
    name: '% of Total Score',
    type: 'percent',
    width: 140,
    render: ({ event_count = 0, weight = 0 }) => {
      return round(((event_count * weight) / (rawScore || 1)) * 100, 1);
    }
  }
])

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


@getScore({ loader: '' })
@lookup({
  id: 'person',
  path: ({ score, match }) => `/scores/${score.id}/users/${match.params.userId}`,
  params: ({ score }) => ({
    lookback: score.getConfig().getLookbackInDays()
  }),
  sortBy: 'weight',
  sortDirection: 'DESC'
})
export default class UserDetails extends Component {
  static propTypes = {
    score: PropTypes.object.isRequired,
    eventBreakdown: PropTypes.array,
    scoreOverTime: PropTypes.array,
    traits: PropTypes.array,
    lastExport: PropTypes.string
  };

  componentDidMount() {
    analytics.track('Person detail page viewed');
  }

  renderSegments = () => {
    const { segments } = this.props.person.data;
    return segments.map(s => <li><Link to={`/segments/${s.id}`}>{ s.name }</Link></li>)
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

  onLookbackChange = ({ key }) => {
    const { person: { updateParams } } = this.props
    updateParams({ lookback: key })
  }

  renderLoading() {
    const { score } = this.props
    const lookbackInDays = score.getConfig().getLookbackInDays()

    return (
      <div>

      <Hero scope="user" lastExport={""} scoreOverTime={[]} email={""} header={""} subHeader={""} score={0} scoreEmoji={""} showAvatar={true} />
      <div className={styles.container}>
        <div className={styles.stats}>
          <div className={styles.cell}>
            <h1>Segments</h1>
            <ul className={styles.segments}>
            </ul>
          </div>

          <div className={styles.cell}>
            <h1>Traits</h1>
            <ul>
            </ul>
          </div>
        </div>
        <div className={classNames(styles.people, styles.cell)}>
          <h1 className={ styles.breakdown }>Event breakdown</h1>
          <div className={styles.dateRange}>
            <Select options={LOOKBACK_OPTIONS} onChange={this.onLookbackChange} value={lookbackInDays} />
          </div>
          <div>
          <Table loading={true} loaderColumns={LOADER_COLUMNS} columns={LOADER_COLUMNS} />
          </div>
        </div>
      </div>
    </div>
    )
  }

  render() {
    const { match, score: scoreObject, person } = this.props
    const { excluded, lookback, scoreOverTime, traits, lastExport, eventBreakdown } = person.data
    const lookbackInDays = scoreObject.getConfig().getLookbackInDays()

    if(person.loading) {
      return this.renderLoading()
    }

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


    const rawScore = eventBreakdown.reduce((total, { event_count = 0, weight = 0 }) => {
      return total + (event_count * weight);
    }, 0);

    return (
      <div>

        <Hero scoreId={scoreObject.id} excluded={excluded} id={parseInt(match.params.userId)} scope="user" lastExport={lastExport} scoreOverTime={scoreOverTime} email={email} header={email} subHeader={name} score={score} scoreEmoji={indicator} showAvatar={true} />
        <div className={styles.container}>
          <div className={styles.stats}>
            <div className={styles.cell}>
              <h1>Segments</h1>
              <ul className={styles.segments}>
                  { this.renderSegments() }
              </ul>
            </div>

            <div className={styles.cell}>
              <h1>Traits</h1>
              <ul>
                { this.traitList(topTraits) }
                { this.traitList(secondaryTraits) }
              </ul>
            </div>
          </div>
          <div className={classNames(styles.people, styles.cell)}>
            <h1 className={ styles.breakdown }>Engagement score breakdown</h1>
            <div className={styles.dateRange}>
              <Select options={LOOKBACK_OPTIONS} onChange={this.onLookbackChange} value={lookback} />
            </div>
            <div>
            <Table loading={person.loading} onSort={person.onSort} columns={COLUMNS(rawScore)} data={eventBreakdown} />
            </div>
          </div>
        </div>
      </div>
    )
  }
}
