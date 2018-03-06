import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from './header';
import Table from 'components/table/simple';
import LoadingTable from './loading_table';
import topUserStyles from './top_users.scss';
import styles from './breakdown.scss';
import { round, percentage, numeric, titleize } from 'util/format';
import lookup from 'decorators/lookup';

const INITIAL_SORT_BY = 'percentage_of_total_score'
const INITIAL_SORT_DIRECTION = 'DESC'
const COLUMNS = [
  { id: 'name', name: 'Event' },
  { id: 'counts', name: 'Total Events' },
  { id: 'weight', name: 'Weight' },
  { id: 'event_score', name: 'Total Weight' },
  { id: 'percentage_of_total_score', name: '% of Total Score' }
];

@lookup({
  id: 'dashboardEventBreakdown',
  path: ({ score }) => `/scores/${score.id}/dashboard/event_breakdown`,
  sortBy: INITIAL_SORT_BY,
  sortDirection: INITIAL_SORT_DIRECTION
})
class Breakdown extends Component {
  render () {
    const { dashboardEventBreakdown } = this.props;
    const { data: { breakdown = [] }, onSort, loading } = dashboardEventBreakdown;

    console.log(breakdown)

    const data = breakdown.map(datum => ([
      titleize(datum.name),
      numeric(datum.counts),
      datum.weight,
      numeric(datum.event_score),
      `${ round(datum.percentage_of_total_score, 1) }%`
    ]));

    return (
      <div className={classNames(topUserStyles.cell, styles.container)}>
        <Header className={styles.header} label="Engagement score breakdown" />
        <Table loading={loading} loaderRowCount={5} onSort={onSort} initialSortBy={INITIAL_SORT_BY} initialSortDirection={INITIAL_SORT_DIRECTION} data={data} columns={COLUMNS} />
      </div>
    );
  }
}

export default Breakdown;
