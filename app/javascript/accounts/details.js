import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import styles from './details.scss';
import classNames from 'classnames';
import Hero from 'components/hero';
import Table from 'components/table/simple';
import Paginator from 'components/paginator';
import { round } from 'util/format';
import { graphql } from 'react-apollo';
import gql from 'graphql-tag';
import { injectStores } from 'lib/stores';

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

const LOADER_EVENTS = [
  { name: 'Event A' },
  { name: 'Event B' },
  { name: 'Event C' },
  { name: 'Event D' }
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

  componentWillUpdate (nextProps) {
    if (this.props.data.loading && !nextProps.data.loading) {
      analytics.track('Account detail viewed', {
        "Account name": (nextProps.data.account.traits.find(t => t.name === 'name') || {}).value
      })
    }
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

  render () {
    const { stripe_plan_id } = this.context.subscription

    // Trial users will get hit with the pay wall so we don't worry about them.
    if (stripe_plan_id === 'watson_monthly' || stripe_plan_id === 'watson_annual') {
      return <Upgrade />
    }

    const { data, scoresStore } = this.props
    const { networkStatus, error, account } = data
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

    return (
      <div>
        <Hero
          scoreId={scoresStore.currentScoreId}
          excluded={account.excluded}
          id={account.id}
          scope="account"
          header={name.value}
          score={round(account.score * 100, 1) || 0}
          scoreOverTime={account.scoreOverTime}
          lastExport={this.context.lastExport}
          scoreEmoji={''}
          showAvatar
        />
        <div className={styles.container}>
          <div className={classNames(styles.people, styles.cell)}>
            <h1 className={styles.count}>
              <span className={styles.totalUsers}>
                {account.totalPeopleCount} Total Users
              </span>
              <span className={styles.activeUsers}>
                {account.activePeople.total} Active
              </span>
            </h1>
            <Table
            loading={false}
            loaderColumns={COLUMNS}
            onSort={this.onSort}
            initialSortBy={account.activePeople.by}
            initialSortDirection={account.activePeople.order}
            data={account.activePeople.results}
            columns={columns}
            fixedColumn={true} />
          <div className={styles.footer}>
            <Paginator
              onPageChange={this.onPageChange}
              total={account.activePeople.total}
              perPage={account.activePeople.first}
              totalPages={Math.ceil(account.activePeople.total / account.activePeople.first)}
              currentPage={(account.activePeople.after + account.activePeople.first) / account.activePeople.first} />
          </div>
          </div>
        </div>
      </div>
    )
  }
}
