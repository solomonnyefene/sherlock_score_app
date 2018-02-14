import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from './header';
import Table from 'components/table/simple';
import LoadingTable from './loading_table';
import styles from './top_users.scss';
import { round } from 'util/format';
import lookup from 'decorators/lookup';

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 400,
    render: ({ id, email }) => ({ id, email })
  },
  {
    name: 'Score',
    type: 'donut',
    render: ({ score }) => round((score * 100), 1)
  },
  {
    name: "Change",
    type: 'normal',
    render: ({ score, score_last_period, score_change }) => {
      const isPositive = score > score_last_period
      const indicator = isPositive ? '﹢' : '﹣'
      const change = round(Math.abs(score_change) * 100, 1)
      const onfire = (change > 25 && isPositive) ? '🔥' : ''
      const iceCold = (change > 25 && !isPositive) ? '❄️' : ''
      return `${ indicator }${ change } pts ${ onfire }${ iceCold }`
    }
  }
];

@lookup({
  path: '/dashboard/active_users',
  loader: (
    <LoadingTable
      rows={20}
      columns={COLUMNS}
      classname={classNames(styles.topUsers, styles.cell)}
    />
  )
})
class TopUsers extends Component {
  render () {
    const { topUsers } = this.props;

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top users" />
        <Table data={topUsers} columns={COLUMNS} />
      </div>
    );
  }
}

export default TopUsers;
