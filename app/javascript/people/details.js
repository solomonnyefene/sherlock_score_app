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
import { sortBy } from 'underscore'

import Scores from 'collections/scores'
import Score from 'models/score'
import queryMount from 'query/mount'

const format = (config, data = []) => {
  const totals = data.reduce((memo, datum) => {
    memo[datum.name.toLowerCase()] = datum.num_times;

    return memo;
  }, {});

  const rows = config.asRows().map(row => {
    row.total = totals[row.event] || 0;

    return row;
  });

  return sortBy(rows, ({ total = 0, weight = 0 }) => -weight * total);
}

const DEFAULT_CONFIG = {
     product_id: 1,
     config: {
       lookback: 604800000,
       event_weights: [
         {
           weight: 1,
           filter: {
             type: 'event',
             event: 'ran report',
             dateRange: {
               type: 'preset',
               preset: 'ever'
             }
           }
         },
         {
          weight: 1,
          filter: {
            type: 'event',
            event: 'exported report',
            dateRange: {
              type: 'preset',
              preset: 'ever'
            }
          }
        }
       ]
     }
}

const SCORE_BREAKDOWN = 'breakdown'
const getBreakdownQuery = ({ config, identity }) => ({
  params: {
    "global_filter": {
      "type": "property",
      "property": 0,
      "comparison_mode": "contains",
      "comparison_string": identity
    },
    date_range: config.getLookbackAsPeriodJSON(),
    events: config.getEvents().map(event => event.get('index'))
  }
})

const SCORE_OVER_TIME = 'scoreOverTime'
const getScoreOverTimeQuery = ({ config, identity }) => ({
  params: {
    global_filter: {
      "type": "property",
      "property": 0,
      "comparison_mode": "contains",
      "comparison_string": identity
    },
    time_period: 'day',
    date_range: {
      type: 'preset',
      preset: 'last_30_days'
    },
    score: {
      lookback: 604800000,
      event_weights: [
        {
          weight: 1,
          filter: {
            type: 'event',
            event: 'ran report',
            dateRange: {
              type: 'preset',
              preset: 'ever'
            }
          }
        },
        {
         weight: 1,
         filter: {
           type: 'event',
           event: 'exported report',
           dateRange: {
             type: 'preset',
             preset: 'ever'
           }
         }
       }
      ]
    }
  },
  options: {
    limit: 10000,
    order: null,
    sort: null
  }
})

export default class PersonDetails extends Component {
  constructor(props) {
    super(props)

    this._beforeAction = this._beforeAction.bind(this)
    this._renderHeader = this._renderHeader.bind(this)
    this._renderTable = this._renderTable.bind(this)

    this.state = {
      product: null,
      score: null,
      events: null
    }
  }

  componentWillMount() {
    this._beforeAction()
    queryMount(SCORE_OVER_TIME, 'score_over_time', this.props.product)
    queryMount(SCORE_BREAKDOWN, 'popular_events', this.props.product)
  }

  _beforeAction () {
    const { product } = this.props;
    const scores = new Scores(null, { product });
    const events = product.getEvents();

    events.load({
      headers: {
        'Authorization': product.getQueryAuth()
      }
    }).then(() => {
      return scores.fetch();
    }).then(() => {
      const score = scores.at(0) || new Score(DEFAULT_CONFIG, { product });

      this.setState({ product, score, events });
    });
  }

  _renderHeader({ name, [name]: { results: { data } } }) {
    const {
      match: {
        params: { email }
      }
    } = this.props

    // Calc avg score.
    const allScoreSum = data.map(d => d.value).reduce((sum, score) => sum + score, 0)
    const avgTotalScore = allScoreSum / data.length
    const avgNormalizedScore = Math.trunc(avgTotalScore / 10)

    const gender = ['men', 'women'][Math.floor(Math.random() * 2)]
    const profileInt = Math.floor(Math.random() * 75)
    const avatarUrl = `https://randomuser.me/api/portraits/${gender}/${profileInt}.jpg`

    return <Hero header={Faker.name.findName()} subHeader={email} score={avgNormalizedScore} avatar={avatarUrl} />
  }

  _renderTable ({ name, [name]: { results: { data } } }) {
    const rows = format(this.state.score.getConfig(), data);
    const BREAKDOWN_DESCRIPTORS = [
      {
        field: 'event',
        label: 'Event',
        render: ({ event }) => event
      },
      {
        field: 'weight',
        label: 'Weight',
        numeric: true,
        formatter: numeric
      },
      {
        field: 'total',
        label: 'Total Events',
        numeric: true,
        formatter: numeric
      },
      {
        field: 'total',
        label: 'Total Score',
        numeric: true,
        formatter: numeric,
        render: ({ total = 0, weight = 0 }) => numeric(total * weight)
      },
      {
        field: 'total',
        label: '% of Total Score',
        numeric: true,
        formatter: percentage,
        render: ({ total = 0, weight = 0 }) => {
          const score = total * weight;
          const sum = rows.reduce((memo, { total, weight }) => memo += total * weight, 0);

          return (
            <div>
              <span className={styles.percentage}>{percentage(score / sum)}</span>
              <div className={styles.progressBar}>
                <ProgressBar now={score / sum} />
              </div>
            </div>
          );
        }
      }
    ];

    return (
      <div>
        <Table columnDescriptors={BREAKDOWN_DESCRIPTORS} rows={rows} />
      </div>
    )
  }

  render() {
    const { score } = this.state
    const {
      product,
      match: {
        params: { email }
      }
    } = this.props

    if (!score)
      return 'Loading...'

    const config = score.getConfig()

    return (
      <div>
        <QueryBox name={SCORE_OVER_TIME} query={getScoreOverTimeQuery({ config, identity: email })} renderer={this._renderHeader} />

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
                <li>
                  <div className={styles.trait}>
                    Name
                  </div>
                  <div className={styles.value}>
                    Lenny Hu
                  </div>
                </li>
                <li>
                  <div className={styles.trait}>
                    Email
                  </div>
                  <div className={styles.value}>
                    { email }
                  </div>
                </li>
                <li>
                  <div className={styles.trait}>
                    Company
                  </div>
                  <div className={styles.value}>
                    ACME Company
                  </div>
                </li>
                <li>
                  <div className={styles.trait}>
                    Title
                  </div>
                  <div className={styles.value}>
                    Designer
                  </div>
                </li>
                <li>
                  <div className={styles.trait}>
                    Created At
                  </div>
                  <div className={styles.value}>
                    2017-01-02
                  </div>
                </li>
              </ul>
            </div>
          </div>
          <div className={classNames(styles.people, styles.cell)}>
            <h1 className={ styles.breakdown }>Engagement score breakdown</h1>
            <QueryBox name={SCORE_BREAKDOWN} query={getBreakdownQuery({ config, identity: email })} renderer={this._renderTable} />
          </div>
        </div>
      </div>
    )
  }
}
