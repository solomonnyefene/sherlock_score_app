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

const COLUMNS = [
  { id: 'name', name: 'Event' },
  { id: 'counts', name: 'Total Events' },
  { id: 'weight', name: 'Weight' },
  { id: 'event_score', name: 'Total Weight' },
  { id: 'percentage', name: '% of Total Score' }
];

@lookup({
  id: 'dashboard:event_breakdown',
  path: '/dashboard/event_breakdown',
  loader: (
    <LoadingTable
      rows={5}
      columns={COLUMNS}
      classname={classNames(topUserStyles.cell, styles.container)}
    />
  )
})
class Breakdown extends Component {
  onSort =  ({ sortBy, sortDirection }) => {
    const { onSort, breakdown } = this.props

    if (sortBy === 'percentage') {
      const total = breakdown.reduce((memo, datum) => datum.event_score + memo, 0);

      onSort({
        dataKey: 'breakdown',
        sorter(a, b) {
          return sortDirection === 'DESC'
          ? round(a.event_score / total, 2) - round(b.event_score / total, 2)
          : round(b.event_score / total, 2) - round(a.event_score / total, 2)
        }
      })
    } else {
      onSort({ sortBy, sortDirection })
    }
  }
  render () {
    const { breakdown } = this.props;
    const total = breakdown.reduce((memo, datum) => datum.event_score + memo, 0);
    const data = breakdown.map(datum => ([
      titleize(datum.name),
      numeric(datum.counts),
      datum.weight,
      numeric(datum.event_score),
      percentage(round(datum.event_score / total, 2))
    ]));

    return (
      <div className={classNames(topUserStyles.cell, styles.container)}>
        <Header className={styles.header} label="Engagement score breakdown" />
        <Table onSort={this.onSort} data={data} columns={COLUMNS} />
      </div>
    );
  }
}

export default Breakdown;
