import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';

import Header from './header';
import styles from './top_accounts.scss';

import Table from 'components/table/simple';
import Faker from 'faker';


const COLUMNS = [
  {
    name: 'Company',
    type: 'identity',
    width: 400
  },
  {
    name: 'Avg Score',
    type: 'donut'
  },
  {
    name: 'Active users'
  },
  {
    name: 'Total users'
  }
];

const COMPANY_DATA = [];

for(let i=0;i<50;i++){
  COMPANY_DATA.push([
    Faker.internet.email(),
    null,
    '-',
    '-'
  ])
}

class TopAccounts extends Component {
  constructor () {
    super();
    this.state = {
      companyData: COMPANY_DATA
    };
  }

  render () {
    const { companyData } = this.state;

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top Accounts" />
        <Table data={companyData} columns={COLUMNS} />
      </div>
    );
  }
}

export default TopAccounts;
