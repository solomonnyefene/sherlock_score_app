import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from './header';
import Table from 'components/table/simple';
import topUserStyles from './top_users.scss';
import styles from './breakdown.scss';
import { round, percentage } from 'util/format';

const COLUMNS = [
  { name: 'Event' },
  { name: 'Total Events' },
  { name: 'Weight' },
  { name: 'Event Score' },
  { name: '% of Total Score' }
];

class Breakdown extends Component {
  render () {
    const { breakdown } = this.props;
    const total = breakdown.reduce((memo, datum) => datum.event_score + memo, 0);
    const data = breakdown.map(datum => ([
      datum.name,
      datum.counts,
      datum.weight,
      datum.event_score,
      percentage(round(datum.event_score / total, 2))
    ]));

    return (
      <div className={classNames(topUserStyles.cell, styles.container)}>
        <Header className={styles.header} label="Engagement score breakdown" />
        <Table data={data} columns={COLUMNS} />
      </div>
    );
  }
}

export default Breakdown;
