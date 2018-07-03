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
    render: ({ totalEvents }) => numeric(totalEvents)
  },
  {
    id: 'weight',
    name: 'Weight',
    render: ({ weight }) => weight
  },
  {
    id: 'event_score',
    name: 'Total Weight',
    render: ({ totalWeight }) => round(totalWeight, 1)
  },
  {
    id: 'percentage_of_total_score',
    name: '% of Total Score',
    render: ({ percentOfTotalScore }) => `${ round(percentOfTotalScore, 1) }%`
  }
];

class Breakdown extends Component {
  render () {
    const { events } = this.props;

    return (
      <div className={classNames(topUserStyles.cell, styles.container)}>
        <Header className={styles.header} label="Engagement score breakdown" />
        <Table loading={false} loaderRowCount={5} data={events} columns={COLUMNS} />
      </div>
    );
  }
}

export default Breakdown;
