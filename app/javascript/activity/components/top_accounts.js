import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from 'dashboard/components/header';
import styles from 'dashboard/components/top_accounts.scss';
import Table from 'components/table/simple';
import { numeric, round } from 'util/format';

const COLUMNS = [
  {
    name: 'Company',
    type: 'company',
    width: 400,
    render: ({ id, name }) => ({ id, name })
  },
  {
    name: 'Total Events',
    type: 'number',
    width: 400,
    render: ({ count }) => count
  },
  {
    id: 'score',
    name: 'Score',
    type: 'donut',
    width: 100,
    render: ({ score }) => round(score * 100, 1)
  }
];

class TopAccounts extends Component {
  static propTypes = {
    topAccounts: PropTypes.array
  };

  render () {
    const { topAccounts = []} = this.props;

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top Accounts" />
        <Table sortable={false} data={topAccounts} columns={COLUMNS} rows={20} />
      </div>
    );
  }
}

export default TopAccounts;
