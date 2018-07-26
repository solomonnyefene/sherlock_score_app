import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import styles from './details.scss';
import { Link } from 'react-router-dom';
import classNames from 'classnames';
import Hero from 'components/hero';
import Table from 'components/table/simple';
import { toCapitalizedWords } from 'util/casing';
import { numeric, round } from 'util/format';
import { findWhere, keys } from 'underscore';
import Select from 'components/km_select';
import { injectStores } from 'lib/stores';
import { graphql } from 'react-apollo';
import gql from 'graphql-tag';
import { METHODS } from 'http';

const LOOKBACK_OPTIONS = [
  { name: 'Yesterday', key: 1 },
  { name: 'Last 7 days', key: 7 },
  { name: 'Last 30 days', key: 30 },
  { name: 'Last 90 days', key: 90 },
  { name: 'Ever', key: 0 }
]

const LOADER_COLUMNS = [
  {
    id: 'name',
    name: 'Event'
  },
  {
    id: 'counts',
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
    id: 'event_score',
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


const COLUMNS =[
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
    render: ({ total_events }) => numeric(total_events)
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
    render: ({ total_weight }) => round(total_weight, 1)
  },
  {
    name: '% of Total Score',
    type: 'percent',
    width: 140,
    render: ({ percent_of_total_score }) => {
      return round(percent_of_total_score, 1);
    }
  }
]

const QUERY = gql`
query User($id: Int!, $scoreId: Int!, $lookback: Int!, $first: Int, $after: Int, $by: String, $order: Order) {
  user(id: $id, score_id: $scoreId) {
    id
    email
    excluded
    score
    score_change
    trendingIndicator: trending_indicator
    scoreOverTime: score_over_time {
      days_ago
      score
    }
    segments {
      id
      name
      kind
    }
    traits {
      name
      value
    }
    events {
      name
      count
    }
    breakdown(lookback: $lookback, first: $first, after: $after, by: $by, order: $order) {
      id
      name
      percent_of_total_score
      total_events
      total_weight
      weight
    }
  }
}
`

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

const stores = {
  scoresStore: 'scoresStore'
};

const options = ({ id, scoresStore }) => ({
  fetchPolicy: 'cache-and-network',
  variables: {
    id: parseInt(id, 10),
    lookback: scoresStore.currentScore.lookback,
    scoreId: scoresStore.currentScoreId,
    first: 50,
    after: 0,
    by: 'weight',
    order: 'DESC'
  }
});

@injectStores(stores)
@observer
@graphql(QUERY, { options })
export default class UserDetails extends Component {
  static propTypes = {
    data: PropTypes.object.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  static contextTypes = {
    lastExport: PropTypes.string.isRequired,
  };

  constructor(props) {
    super(props)

    // Apollo's client has a bug where updated variables don't get passed
    // down as props so we need to keep track of the lookback variables
    // ourselves.
    this.state = {
      lookback: props.scoresStore.currentScore.lookback
    }
  }
  componentDidMount() {
    analytics.track('Person detail page viewed');
  }

  renderSegments = () => {
    const { segments } = this.props.data.user
    return segments.map(s => <li><Link to={`/segments/${s.id}`}>{ s.name }</Link></li>)
  }

  traitList = list => {
    const listItems = list.map(({ name, value }) => (
      <li key={name}>
        <div title={name} className={styles.trait}>{TRAITS[name].name}</div>
        <div title={value} className={styles.value}>{value}</div>
      </li>
    ));

    return (
      <div>
        {listItems}
      </div>
    );
  }

  onLookbackChange = ({ key }) => {
    this.setState({ lookback: key })
    this.props.data.fetchMore({
      variables: { lookback: key },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) {
          return prev
        }

        return {
          ...prev,
          user: {
            ...prev.user,
            breakdown: fetchMoreResult.user.breakdown
          }
        }
      }
    })

  }
  onSort = ({ sortBy, sortDirection }) => this.props.data.fetchMore({
    variables: { by: sortBy, order: sortDirection },
    updateQuery: (prev, { fetchMoreResult }) => {
      if (!fetchMoreResult) {
        return prev
      }

      return {
        ...prev,
        user: {
          ...prev.user,
          breakdown: fetchMoreResult.user.breakdown
        }
      }
    }
  })

  renderLoading(lookback) {
    return (
      <div>

      <Hero scope="user" lastExport="" scoreOverTime={[]} email="" header="" subHeader="" score={0} scoreEmoji="" showAvatar />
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
            <Select options={LOOKBACK_OPTIONS} onChange={this.onLookbackChange} value={lookback} />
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
    const { scoresStore, data } = this.props
    const { networkStatus, error, user, variables } = data

    switch (networkStatus) {
      case 1:
        return this.renderLoading()
      case 8:
        console.error('[UserDetail] ', error)
    }

    const nameTrait = findWhere(user.traits, { name: 'name' }) || {};
    const name = nameTrait.value || user.email;
    const topTraits = user.traits.filter(trait => TRAITS[trait.name] && TRAITS[trait.name].primary);
    const secondaryTraits = user.traits.filter(trait => TRAITS[trait.name] && !TRAITS[trait.name].primary);

    return (
      <div>

        <Hero
          scoreId={scoresStore.currentScoreId}
          excluded={user.excluded}
          id={user.id} scope="user"
          lastExport={this.context.lastExport}
          scoreOverTime={user.scoreOverTime}
          email={user.email}
          header={user.email}
          subHeader={name}
          score={round(user.score * 100, 1)}
          scoreEmoji={user.trendingIndicator || ''}
          showAvatar={true} />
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
              <Select options={LOOKBACK_OPTIONS} onChange={this.onLookbackChange} value={this.state.lookback} />
            </div>
            <div>
            <Table initialSortBy="weight" initialSortDirection="DESC" onSort={this.onSort} columns={COLUMNS} data={user.breakdown} />
            </div>
          </div>
        </div>
      </div>
    )
  }
}
