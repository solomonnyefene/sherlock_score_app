import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import 'react-virtualized/styles.css';

import Header from './header';
import styles from './top_users.scss';

import { numeric, percentage, round } from 'util/format';
import QueryBox from 'views/query_boxes/query_box';
import QueryPaginator from 'components/query_paginator';
import TableWithQuery from 'views/query_boxes/table_with_query';
import IdentityResult from 'components/identity_result';
import NumericalChangeIndicator from 'components/numerical_change_indicator';
import Period from 'models/period';

import Table from 'components/table/simple';

const RELATIVE_TO_DATE = Period.lastXDays(30).toJSON();

const getRankQuery = config => {
  const rawScore = config.toJSON();
  const subject = config.toParams();
  const relative = config.toParams();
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
          subject: rawScore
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
          subject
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

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 400
  },
  {
    name: 'Rank'
  },
  {
    name: 'Score',
    type: 'donut'
  },
  {
    name: '% change vs last 30 days',
    type: 'percentChange',
    width: 200
  }
]

class TopUsers extends Component {
  static propTypes = {
    score: PropTypes.object.isRequired
  };

  _renderTable ({ name, [name]: { results: { data } } }) {
    const tableData = data.map(r => {
      const rank = r.columns[1];
      const score = r.columns[2];
      const oldScore = r.columns[3];
      return [r.identity, rank, score, [score, oldScore]];
    });

    return (
      <Table data={tableData} columns={COLUMNS} />
    );
  }

  render () {
    const { score } = this.props;
    const rankQuery = getRankQuery(score.getConfig());

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top users" />
        <QueryBox name="topUsers" query={rankQuery} renderer={this._renderTable} />
        <QueryPaginator name="topUsers" />
      </div>
    );
  }
}

export default TopUsers;
