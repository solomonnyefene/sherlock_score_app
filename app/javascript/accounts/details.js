import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import moment from 'moment';
import createRange from 'lodash/range';

import styles from './details.scss';
import theme from '../lib/ui_common/score_theme.scss';
import LineChart from 'components/charts/line';
import Donut from 'components/donut';
import Avatar from 'components/avatar';
import Card from 'components/card';
import Badge from 'components/badge';
import TabbedView from 'components/tabbed_view';
import TraitList from 'components/trait_list';
import Table from 'components/table/simple';
import Paginator from 'components/paginator';
import { round } from 'util/format';
import { graphql } from 'react-apollo';
import gql from 'graphql-tag';
import { injectStores } from 'lib/stores';

const DATE_FORMAT = 'll';

const QUERY = gql`
  query Account($id: Int!, $scoreId: Int!, $first: Int, $after: Int, $by: String, $order: Order) {
	  account(id: $id, score_id: $scoreId) {
	  	id
      name
      score
      excluded
      totalPeopleCount: total_people_count
      traits {
        name
        value
      }
      scoreOverTime: score_over_time {
        days_ago
        score
      }
      activePeople: active_people(first: $first, after: $after, by: $by, order: $order) {
        total
        first
        after
        by
        order
        results {
          id
        	email
          score
          score_change
          score_last_period
          events {
            name
            count
          }
        }
      }
    }
  }
`;

const NON_EVENT_COLUMNS = ['id', 'email', 'user_id', 'score', 'score_yesterday', 'score_last_period', 'score_change', 'profile_id'];
const COLUMNS = [
  {
    id: 'email',
    name: 'Identity',
    type: 'identity',
    width: 280,
    render: ({ id, email }) => ({ id, email })
  },
  {
    id: 'score',
    name: 'Score',
    type: 'donut',
    width: 100,
    render: ({ score }) => round(score * 100, 1)
  },
  {
    id: 'score_change',
    name: 'Change',
    type: 'scoreChange',
    render: ({ score_change, score_last_period, score }) => ({ score_change, score_last_period, score })
  }
];

const stores = {
  scoresStore: 'scoresStore'
};

const options = ({ scoresStore, id }) => ({
  variables: {
    id: parseInt(id, 10),
    scoreId: scoresStore.currentScoreId,
    first: 50,
    after: 0,
    by: 'score',
    order: 'DESC'
  }
});

@injectStores(stores)
@observer
@graphql(QUERY, { options })
export default class AccountDetails extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  }

  constructor (props) {
    super(props);
    
    analytics.track('Account detail page viewed');
  }

  onSort = ({ sortBy, sortDirection }) => this.props.data.fetchMore({
    variables: { by: sortBy, order: sortDirection },
    updateQuery: (prev, { fetchMoreResult }) => {
      if (!fetchMoreResult) {
        return prev
      }

      return {
        ...prev,
        account: {
          ...prev.account,
          activePeople: fetchMoreResult.account.activePeople
        }
      }
    }
  })

  onPageChange = page => {
    const { account } = this.props.data
    this.props.data.fetchMore({
      variables: {
        after: (page * account.first) - account.first,
        first: account.first,
        by: account.by,
        order: account.order
      },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) {
          return prev
        }

        return {
          ...prev,
          account: {
            ...prev.account,
            activePeople: fetchMoreResult.account.activePeople
          }
        }
      }
    })
  }

  chartData = () => {
    const scoreOverTime = this.props.data.account.scoreOverTime
    const range = 30
    const { lastExport } = this.context

    moment.locale()

    return createRange(range)
    .map(days_ago => scoreOverTime.find(s => s.days_ago === days_ago) || ({ days_ago, score: 0 }))
    .reverse()
    .map(({ score, days_ago }) => {
      const roundedScore = round(score * 100, 1)
      const date = moment(lastExport).subtract(days_ago, 'days').format(DATE_FORMAT)

      return {
        date,
        score: roundedScore
      }
    })
  }

  render () {
    const { data } = this.props
    const { networkStatus, error, account } = data

    const score = (account && account.score) || 0

    const { stripe_plan_id } = this.context.subscription

    // Trial users will get hit with the pay wall so we don't worry about them.
    if (stripe_plan_id === 'watson_monthly' || stripe_plan_id === 'watson_annual') {
      return <Upgrade />
    }

    switch (networkStatus) {
      case 1:
        return "Loading...."
      case 8:
        console.error('[Account > Detail] ', error)
        break
    }

    const name = account.traits.find(t => t.name === 'name') || {}
    let columns = COLUMNS
    if (account.activePeople.results[0]) {
      const eventColumns = account.activePeople.results[0].events
        .filter(e => NON_EVENT_COLUMNS.indexOf(e.name) == -1)
        .map(e => ({
          id: e.name,
          name: e.name,
          type: 'number',
          width: 150,
          render: row => {
            const event = row.events.find(x => x.name === e.name)
            if (event) {
              return round(event.count, 0)
            }
          }
        }))

        columns = [...columns, ...eventColumns]
    }

    const traits = [
      {
        label: 'Active users',
        value: account.activePeople.total.toString(),
        visible: true
      },
      {
        label: 'Total users',
        value: account.totalPeopleCount.toString(),
        visible: true
      }
    ];
    
    return (
      <div className={styles.wrapper}>
        <div className={styles.left}>
          <Card>
            <div className={styles.photoContainer}>
              <Avatar email="none" size={75} className={styles.center} />
              <h1>{name.value || account.id}</h1>
            </div>
            <div className={styles.innerContainer}>
              <h5>Traits</h5>
              <TraitList traits={traits} />
            </div>
            {/*<div className={styles.segmentsContainer}>
              <h5>Segments</h5>
              <div className={styles.segments}>
                <Badge className={styles.segment}>Red Hot 🔥</Badge>
              </div>
            </div>*/}
          </Card>
        </div>
        <div className={styles.right}>
          <Card className={styles.chartCard}>
            <div className={styles.chartHeader}>
              Average score {/*<i className="fa fa-caret-down"/>*/}
            </div>
            <div className={styles.chartBody}>
              <div className={styles.chartMetrics}>
                <div className={styles.pieAndLabel}>
                  <div className={styles.donutWrapper}>
                    <Donut
                      percent={score * 100}
                      text={score ? round(score * 100, 1) : '-'}
                      fillColor={theme.carribbeanGreen}
                      textColor={theme.carribbeanGreen}
                      bottomLabel="Avg score"
                      radius={70}
                      strokeWidth={10}
                      bottomTextColor={theme.lightTextColor}
                    />
                  </div>
                  <div className={styles.numberWrapper}>
                    {/*<span className={styles.number}>+ 14%</span> vs last period*/}
                  </div>
                </div>
              </div>
              <div className={styles.chartContainer}>
                <div className={styles.chartTitle}>
                  <h6>Average score over time</h6>
                  <div className={styles.selectContainer}>
                    {/* <Select options={OPTIONS} value={30} /> */}
                  </div>
                </div>
                <div className={styles.chart}>
                  <LineChart data={this.chartData()} hideDate />
                </div>
              </div>
            </div>
          </Card>
          <Card className={styles.tableCard}>
            <TabbedView>
              <TabbedView.View tab="users" label="Users">
                <div>
                  <Table
                    loading={false}
                    loaderColumns={COLUMNS}
                    onSort={this.onSort}
                    initialSortBy={account.activePeople.by}
                    initialSortDirection={account.activePeople.order}
                    data={account.activePeople.results}
                    columns={columns}
                    fixedColumn
                  />
                  <div className={styles.footer}>
                    <Paginator
                      onPageChange={this.onPageChange}
                      total={account.activePeople.total}
                      perPage={account.activePeople.first}
                      totalPages={Math.ceil(account.activePeople.total / account.activePeople.first)}
                      currentPage={(account.activePeople.after + account.activePeople.first) / account.activePeople.first} />
                  </div>
                </div>
              </TabbedView.View>
              <TabbedView.View tab="activity" label="Activity breakdown" hidden />
              {/*<TabbedView.View tab="activity" label="Activity breakdown">
                <div className={styles.tableContainer}>
                  <div className={styles.tableTitle}>
                    <h5>Activity breakdown</h5>
                    <div className={styles.selectContainer}>
                      <Select options={OPTIONS} value={30} />
                    </div>
                  </div>
                  <div className={styles.tableBody}>
                    <table>
                      <thead>
                        <tr>
                          <th>Event</th>
                          <th>Times</th>
                          <th>% of Total Score</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>Campaigns selected</td>
                          <td>10</td>
                          <td><Percent cellData={47} /></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </TabbedView.View>*/}
            </TabbedView>
          </Card>
        </div>
      </div>
    )
  }
}
