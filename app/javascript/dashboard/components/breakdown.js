import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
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
  {
    id: 'name',
    name: 'Event Name',
    render: ({ id, name }) => <Link to={`/activity/${id}`}>{titleize(name)}</Link>
  },
  {
    id: 'counts',
    name: 'Total Events',
    render: ({ counts }) => numeric(counts)
  },
  {
    id: 'weight',
    name: 'Weight',
    render: ({ weight }) => weight
  },
  {
    id: 'event_score',
    name: 'Total Weight',
    render: ({ event_score }) => numeric(event_score)
  },
  {
    id: 'percentage_of_total_score',
    name: '% of Total Score',
    render: ({ percentage_of_total_score }) => `${ round(percentage_of_total_score, 1) }%`
  }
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

    return (
      <div className={classNames(topUserStyles.cell, styles.container)}>
        <Header className={styles.header} label="Engagement score breakdown" />
        <Table loading={loading} loaderRowCount={5} onSort={onSort} initialSortBy={INITIAL_SORT_BY} initialSortDirection={INITIAL_SORT_DIRECTION} data={breakdown} columns={COLUMNS} />
      </div>
    );
  }
}

export default Breakdown;
