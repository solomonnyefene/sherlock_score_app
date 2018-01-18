import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from './header';
import styles from './top_accounts.scss';
import Table from 'components/table/simple';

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
        <Table data={topAccounts} columns={COLUMNS} />
      </div>
    );
  }
}

export default TopAccounts;
