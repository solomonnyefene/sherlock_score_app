import React from 'react';
import { observer } from 'mobx-react';
import { graphql } from 'react-apollo';
import gql from 'graphql-tag';
import moment from 'moment';
import isNil from 'lodash/isNil';

import Table from 'components/table/simple';
import Paginator from 'components/paginator';
import { round } from 'util/format';
import { injectStores } from 'lib/stores';
import styles from './table.scss';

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
    width: 110,
    render: ({ score }) => round(score * 100, 1)
  },
  {
    id: 'score_change',
    name: 'Change',
    type: 'scoreChange',
    width: 110,
    render: ({ score_change, score_last_period, score }) => ({ score_change, score_last_period, score })
  },
  {
    id: 'last_seen',
    name: 'Last Active',
    width: 110,
    render: ({ last_seen }) => {
      
      if (isNil(last_seen)) {
        return null;
      }

      if (!last_seen) {
        return 'Yesterday';
      }

      const daysAgo = last_seen + 1;

      return moment().subtract(daysAgo, 'days').fromNow();
    }
  },
  {
    id: 'first_seen',
    name: 'Tenure',
    width: 110,
    render: ({ first_seen }) => (
      first_seen ? moment.unix(first_seen / 1000).fromNow(true) : 'N/A'
    )
  }
];

const QUERY = gql`
  query Account($id: Int!, $scoreId: Int!, $first: Int, $after: Int, $by: String, $order: Order) {
    account(id: $id, score_id: $scoreId) {
      id
      totalPeopleCount: total_people_count
      totalActivePeopleCount: total_active_people_count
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
          first_seen
          last_seen
          events {
            name
            count
          }
        }
      }
    }
  }
`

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
export default class UserTableContainer extends React.Component {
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

  render() {
    const { account } = this.props.data;
    if (!account) {
      return <h6>Loading...</h6>;
    }

    let columns = COLUMNS
    // if (account.activePeople.results[0]) {
    //   const eventColumns = account.activePeople.results[0].events
    //     .filter(e => NON_EVENT_COLUMNS.indexOf(e.name) == -1)
    //     .map(e => ({
    //       id: e.name,
    //       name: e.name,
    //       type: 'number',
    //       width: 150,
    //       render: row => {
    //         const event = row.events.find(x => x.name === e.name)
    //         if (event) {
    //           return round(event.count, 0)
    //         }
    //       }
    //     }))

    //     columns = [...columns, ...eventColumns]
    // }

    return (
      <div className={styles.tableContainer}>
        <div className={styles.tableTitle}>
          <h5>
            {account.totalActivePeopleCount} active users
            <i>/ {account.totalPeopleCount} total</i>
          </h5>
          <div className={styles.selectContainer}>
            {/* <Select options={OPTIONS} value={30} /> */}
          </div>
        </div>
        <div className={styles.tableBody}>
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
          <div>
            <Paginator
              onPageChange={this.onPageChange}
              total={account.activePeople.total}
              perPage={account.activePeople.first}
              totalPages={Math.ceil(account.activePeople.total / account.activePeople.first)}
              currentPage={(account.activePeople.after + account.activePeople.first) / account.activePeople.first} />
          </div>
        </div>
      </div>
    )
  }
}
