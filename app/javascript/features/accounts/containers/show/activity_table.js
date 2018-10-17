import React from 'react';
import { observer } from 'mobx-react';
import { graphql } from 'react-apollo';
import gql from 'graphql-tag';
import { Link } from 'react-router-dom';
import sumBy from 'lodash/sumBy';
import orderBy from 'lodash/orderBy';
import filter from 'lodash/filter';

import Select from 'components/km_select';
import Table from 'components/table.js';
import { round, numeric } from 'util/format';
import { injectStores } from 'lib/stores';
import { titleize } from 'util/format';
import styles from './table.scss';
import Percent from 'components/table/cells/percent';

const COLS = {
  name: 'name',
  times: 'totalEvents',
  weight: 'weight',
  totalWeight: 'totalScore',
  percent: 'totalScore'
};

const LOOKBACK_OPTIONS = [
  { name: 'Yesterday', key: 1 },
  { name: 'Last 7 days', key: 7 },
  { name: 'Last 30 days', key: 30 },
  { name: 'Ever', key: 0 }
];

const QUERY = gql`
  query Account($id: Int!, $scoreId: Int!, $lookback: Int!) {
    account(id: $id, score_id: $scoreId) {
      id
      activityBreakdown: activity_breakdown(lookback: $lookback) {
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
`;

const stores = {
  scoresStore: 'scoresStore'
};

const options = ({ scoresStore, id }) => ({
  variables: {
    id: parseInt(id, 10),
    scoreId: scoresStore.currentScoreId,
    lookback: 7
  }
});

@injectStores(stores)
@observer
@graphql(QUERY, { options })
export default class ActivityTableContainer extends React.Component {
  state = {
    sort: 'totalScore',
    direction: 'desc',
    showUnscored: false,
    lookback: 7
  };

  componentDidMount () {
    analytics.track('Viewed account activity');
  }

  getColumns() {
    const { activityBreakdown } = this.props.data.account;
    const scoreId = this.props.scoresStore.currentScoreId;
    
    const overallScore = sumBy(activityBreakdown, 'totalScore');

    return [
      {
        id: 'name',
        name: 'Event',
        render: ({ id, name }) => (
          <Link value={name} to={`/scores/${scoreId}/activity/${id}`}>
            {titleize(name)}
          </Link>
        )
      },
      {
        id: 'times',
        name: 'Times',
        width: 110,
        render: ({ totalEvents }) => numeric(round(totalEvents, 1))
      },
      {
        id: 'weight',
        name: 'Weight',
        type: 'number',
        width: 110,
        render: ({ weight }) => (
          <span value={weight}>
            {numeric(weight)}
          </span>
        )
      },
      {
        id: 'totalWeight',
        name: 'Total Score',
        type: 'number',
        width: 110,
        render: ({ totalScore }) => (
          <span value={totalScore}>
            {numeric(totalScore)}
          </span>
        )
      },
      {
        id: 'percent',
        name: '% Of Total Score',
        type: 'percent',
        render: ({ totalScore }) => {
          const cellData = round(totalScore / overallScore * 100, 0);

          return (
            <span value={totalScore}>
              {Percent({ cellData })}
            </span>
          )
        }
      }
    ];

  }

  handleTableSort = (aElement, bElement) => {
    let a = aElement.props.value;
    let b = bElement.props.value;

    a = a === null || a === undefined ? -Infinity : a;
    b = b === null || b === undefined ? -Infinity : b;

    a = typeof a === "string" ? a.toLowerCase() : a;
    b = typeof b === "string" ? b.toLowerCase() : b;

    if (a > b) {
      return 1;
    }

    if (a < b) {
      return -1;
    }

    return 0;
  };

  toggleShowUnscored = () => {
    this.setState({ showUnscored: !this.state.showUnscored });
  };

  onLookbackChange = ({ key }) => {
    analytics.track('Toggled account activity date range');
    this.setState({ lookback: key });

    this.props.data.fetchMore({
      variables: { lookback: key },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) {
          return prev;
        }

        return {
          ...prev,
          account: fetchMoreResult.account
        };
      }
    });
  };

  render() {
    const { account } = this.props.data;
    if (!account) {
      return <h6>Loading...</h6>;
    }

    const { sort, direction } = this.state;
    const data = orderBy(
      account.activityBreakdown, [sort, 'weight'], [direction, 'asc']
    );
    const filteredData = this.state.showUnscored ? data : filter(
      data, event => event.weight
    );

    return (
      <div className={styles.tableContainer}>
        <div className={styles.tableTitle}>
          <h5>Activity breakdown</h5>
          <div className={styles.selectContainer}>
            <Select
              options={LOOKBACK_OPTIONS}
              value={this.state.lookback}
              onChange={this.onLookbackChange}
            />
          </div>
        </div>
        <div className={styles.tableBody}>
          <Table
            loading={false}
            data={filteredData}
            columns={this.getColumns()}
            pageSize={filteredData.length}
            defaultSortMethod={this.handleTableSort}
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
