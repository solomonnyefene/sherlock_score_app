import React from 'react';
import { observer } from 'mobx-react';
import { graphql } from 'react-apollo';
import gql from 'graphql-tag';
import moment from 'moment';
import isNil from 'lodash/isNil';
import isArray from 'lodash/isArray';

import Table from 'components/new_table';
import { Donut, Identity, ScoreChange } from 'components/new_table/cells';
import { round } from 'util/format';
import { injectStores } from 'lib/stores';
import styles from './table.scss';

const COLUMNS = [
  {
    id: 'email',
    name: 'Identity',
    width: 280,
    render: ({ row: { id, email, _original } }) => (
      <Identity cellData={{ id: id || _original.id, email }} />
    ),
    accessor: row => row.email,
  },
  {
    id: 'score',
    name: 'Score',
    width: 140,
    render: ({ value }) => <Donut value={ round(value * 100, 1) } />,
    accessor: row => row.score,
  },
  {
    id: 'score_change',
    name: 'Change',
    width: 140,
    render: ({ value }) => <ScoreChange value={value} />,
    accessor: row => row.score_change,
  },
  {
    id: 'last_seen',
    name: 'Last Active',
    width: 140,
    defaultSortDesc: false,
    render: ({ value }) => {
      if (isNil(value)) {
        return '-';
      }

      if (!value) {
        return 'Yesterday';
      }

      const daysAgo = value + 1;

      return moment().subtract(daysAgo, 'days').fromNow();
    },
    accessor: row => row.last_seen
  },
  {
    id: 'first_seen',
    name: 'Tenure',
    width: 140,
    render: ({ value }) => value ? moment.unix(value / 1000).fromNow(true) : 'N/A',
    accessor: row => row.first_seen
  },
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
  fetchData = state => {
    const { page, sorted } = state
    const { account: { activePeople } } = this.props.data

    this.props.data.fetchMore({
      variables: {
        after: ((page + 1) * activePeople.first) - activePeople.first,
        first: activePeople.first,
        by: isArray(sorted) ? sorted[0].id : activePeople.by,
        order: isArray(sorted) ? sorted[0].desc ? 'DESC' : 'ASC' : activePeople.order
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

    const pages = Math.ceil(account.totalPeopleCount / account.activePeople.first)
    const pageSize = account.activePeople.results.length < account.activePeople.first
      ? account.activePeople.results.length
      : account.activePeople.first

    return (
      <div className={styles.tableContainer}>
        <div className={styles.tableTitle}>
          <h5>
            {account.totalActivePeopleCount} active users
            <i>/ {account.totalPeopleCount} total</i>
          </h5>
        </div>
        <div className={styles.tableBody}>
          <Table
            manual
            fixedFirstCol
            defaultSortDesc
            pages={pages}
            loading={!account}
            onFetchData={this.fetchData}
            defaultSorted={[
              {
                id: account.activePeople.by,
                desc: account.activePeople.order.toLowerCase() === 'desc'
              },
            ]}
            data={account.activePeople.results}
            total={account.totalPeopleCount}
            pageSize={pageSize}
            defaultPageSize={account.activePeople.first}
            columns={COLUMNS}
          />
        </div>
      </div>
    )
  }
}
