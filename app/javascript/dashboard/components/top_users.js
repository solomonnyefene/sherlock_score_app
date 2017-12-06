import React, { Component } from 'react';
import { AutoSizer, Table, Column, ColumnSizer, Grid } from 'react-virtualized';
import classNames from 'classnames';
import 'react-virtualized/styles.css';

import Header from './header';
import styles from './top_users.scss';

import { numeric, percentage, round } from 'util/format';
import TableWithQuery from 'views/query_boxes/table_with_query';
import IdentityResult from 'components/identity_result';
import NumericalChangeIndicator from 'components/numerical_change_indicator';

const RELATIVE_TO_DATE = {
  type: 'preset',
  preset: 'last_30_days'
};

const MOCK_SCORE_CONFIG = {
  event_weights: [
    {
      weight: 1,
      filter: {
        type: 'event',
        event: 'ran report'
      }
    }
  ],
  lookback: 604800000
};

const getRankQuery = config => {
  const subject = JSON.parse(JSON.stringify(MOCK_SCORE_CONFIG))
  const relative = JSON.parse(JSON.stringify(MOCK_SCORE_CONFIG))

  relative.relative_to = RELATIVE_TO_DATE;

  return {
    params: {
      type: 'group',
      filter: {
        type: 'or',
        operands: subject.event_weights.map(({ filter }) => filter)
      },
      calculations: [
        {
          type: 'engagement_score',
          subject
        },
        {
          type: 'rank',
          subject: {
            index: 0
          },
          reverse: true
        },
        {
          type: 'engagement_score',
          subject: relative
        }
      ]
    },
    options: {
      sort: 2,
      order: 'asc',
      limit: 50,
      offset: 0
    }
  };
};

const RANK_DESCRIPTORS = [
  {
    field: 'identity',
    label: 'Identity',
    render: ({ identity, __kmid }) => (
      <IdentityResult identity={identity} __kmid={__kmid} styles={styles} />
    )
  },
  {
    field: 'columns_2',
    label: 'Rank',
    numeric: true,
    formatter: numeric,
    render: ({ columns: [, rank] }) => numeric(rank)
  },
  {
    field: 'columns_1',
    label: 'Score',
    numeric: true,
    formatter: numeric,
    render: ({ columns: [score] }) => numeric(score)
  },
  {
    field: 'columns_3',
    label: '% change vs last 30 days',
    numeric: true,
    formatter: percentage,
    render: ({ columns: [score,, oldScore] }) => {
      const change = round((score - oldScore) / (oldScore || 1));

      return <NumericalChangeIndicator value={change} formatter={percentage} />;
    }
  }
];

class TopUsers extends Component {
  render () {
    const { config } = this.props; // TODO: pass in config
    const rankQuery = getRankQuery(config);

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top users" />
        <TableWithQuery
          name="topUsers"
          query={rankQuery}
          columnDescriptors={RANK_DESCRIPTORS}
        />
      </div>
    );
  }
}

export default TopUsers;
