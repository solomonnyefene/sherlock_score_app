import PropTypes from 'prop-types';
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
import Period from 'models/period';

const RELATIVE_TO_DATE = Period.lastXDays(30).toJSON();

const getRankQuery = config => {
  const subject = config.toJSON();
  const relative = config.toJSON();
  const period = config.getLookbackAsPeriodJSON();
  const operands = config.getFilters().map(filter => {
    const json = filter.toJSON();
    json.date_range = period;

    return json;
  });

  relative.relative_to = RELATIVE_TO_DATE;

  return {
    params: {
      type: 'group',
      filter: {
        type: 'or',
        operands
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
  static propTypes = {
    score: PropTypes.object.isRequired
  };

  render () {
    const { score } = this.props;
    const rankQuery = getRankQuery(score.getConfig());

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
