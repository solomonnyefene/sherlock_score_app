import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from 'dashboard/components/header';
import styles from 'dashboard/components/top_accounts.scss';
import LoadingTable from 'components/loading_table';

const COLUMNS = [
  {
    name: 'Company',
    type: 'identity',
    width: 400
  },
  {
    name: 'Avg Score',
    type: 'donut'
  }
];

const DUMMY_DATA = new Array(20).fill(['', null]);

class TopAccounts extends Component {
  static propTypes = {
    topAccounts: PropTypes.array
  };

  render () {
    const { topAccounts = DUMMY_DATA } = this.props;

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top Accounts" />
        <LoadingTable columns={COLUMNS} rows={20} />
      </div>
    );
  }
}

export default TopAccounts;
