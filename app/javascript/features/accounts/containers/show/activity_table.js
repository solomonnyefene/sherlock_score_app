import React from 'react';
import { observer } from 'mobx-react';
import { graphql } from 'react-apollo';
import gql from 'graphql-tag';
import { Link } from 'react-router-dom';
import sumBy from 'lodash/sumBy';
import sortBy from 'lodash/sortBy';
import filter from 'lodash/filter';

import Table from 'components/table/simple';
import { round, numeric } from 'util/format';
import { injectStores } from 'lib/stores';
import { titleize } from 'util/format';
import styles from './table.scss';
//import Paginator from 'components/paginator';

const QUERY = gql`
  query Account($id: Int!, $scoreId: Int!) {
    account(id: $id, score_id: $scoreId) {
      id
      activityBreakdown: activity_breakdown {
        id
        name
        activeUsers: active_users
        totalEvents: total_events
        avgEventsPerUser: avg_events_per_user
        avgScorePerUser: avg_score_of_user
        weight
        totalScore: total_score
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
export default class ActivityTableContainer extends React.Component {
  // onSort = ({ sortBy, sortDirection }) => this.props.data.fetchMore({
  //   variables: { by: sortBy, order: sortDirection },
  //   updateQuery: (prev, { fetchMoreResult }) => {
  //     if (!fetchMoreResult) {
  //       return prev
  //     }

  //     return {
  //       ...prev,
  //       account: {
  //         ...prev.account,
  //         activePeople: fetchMoreResult.account.activePeople
  //       }
  //     }
  //   }
  // })

  // onPageChange = page => {
  //   const { account } = this.props.data
  //   this.props.data.fetchMore({
  //     variables: {
  //       after: (page * account.first) - account.first,
  //       first: account.first,
  //       by: account.by,
  //       order: account.order
  //     },
  //     updateQuery: (prev, { fetchMoreResult }) => {
  //       if (!fetchMoreResult) {
  //         return prev
  //       }

  //       return {
  //         ...prev,
  //         account: {
  //           ...prev.account,
  //           activePeople: fetchMoreResult.account.activePeople
  //         }
  //       }
  //     }
  //   })
  // }

  state = {
    sortedData: null,
    showUnscored: false
  };

  getColumns() {
    const { activityBreakdown } = this.props.data.account;
    const scoreId = this.props.scoresStore.currentScoreId;
    
    const overallScore = sumBy(activityBreakdown, 'totalScore');

    return [
      {
        id: 'name',
        name: 'Event',
        render: ({ id, name }) => (
          <Link to={`/scores/${scoreId}/activity/${id}`}>
            {titleize(name)}
          </Link>
        )
      },
      {
        id: 'times',
        name: 'Times',
        width: 110,
        render: ({ totalEvents }) => numeric(totalEvents)
      },
      {
        id: 'weight',
        name: 'Weight',
        width: 110,
        render: ({ weight }) => numeric(weight)
      },
      {
        id: 'totalWeight',
        name: 'Total Score',
        width: 110,
        render: ({ totalScore }) => numeric(totalScore)
      },
      {
        id: 'percent',
        name: '% Of Total Score',
        type: 'percent',
        render: ({ totalScore }) => round(totalScore / overallScore * 100, 0)
      }
    ];

  }

  handleTableSort = ({ sortBy: by, sortDirection }) => {
    const { activityBreakdown } = this.props.data.account;
    const sortedData = sortBy(activityBreakdown, by, sortDirection);
    this.setState({ sortedData });
  };

  toggleShowUnscored = () => {
    this.setState({ showUnscored: !this.state.showUnscored });
  };

  render() {
    const { account } = this.props.data;
    if (!account) {
      return <h6>Loading...</h6>;
    }

    const data = this.state.sortedData || account.activityBreakdown;
    const filteredData = this.state.showUnscored ? data : filter(
      data, event => event.weight
    );

    return (
      <div className={styles.tableContainer}>
        <div className={styles.tableTitle}>
          <h5>Activity breakdown</h5>
          <div className={styles.selectContainer}>
            {/* <Select options={OPTIONS} value={30} /> */}
          </div>
        </div>
        <div className={styles.tableBody}>
          <Table
            loading={false}
            initialSortBy={"times"}
            initialSortDirection={"desc"}
            data={filteredData}
            columns={this.getColumns()}
            fixedColumn
            onSort={this.handleTableSort}
          />
          <div className={styles.unscoredToggle}>
            <a onClick={this.toggleShowUnscored}>
              {
                this.state.showUnscored
                  ? 'Hide unscored events'
                  : 'Show unscored events'
              }
            </a>
          </div>
        </div>
      </div>
    );
  }
}
