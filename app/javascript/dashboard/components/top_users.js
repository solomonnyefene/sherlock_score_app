import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import 'react-virtualized/styles.css';

import Header from './header';
import styles from './top_users.scss';

import Table from 'components/table/simple';


const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 400
  },
  {
    name: 'Rank'
  },
  {
    name: 'Score',
    type: 'donut'
  }
];

class TopUsers extends Component {
  constructor () {
    super();
    this.state = {
      userData: []
    };
  }

  componentDidMount () {
    let token = document.querySelector('[name=csrf-token]').getAttribute('content');

    fetch('/scores/1/top_users', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-CSRF-Token': token
      },
      credentials: 'same-origin'
    }).then(results => {
        return results.json();
      })
      .then(({ offset, data: data }) => {
        let userData = [];

        data.map((row, index) => {
          userData.push([
            row[0],
            offset + 1 + index,
            Math.round(row[1] * 100)
          ]);
        });

        this.setState({ userData });
      });
  }

  render () {
    const { userData } = this.state;

    return (
      <div className={classNames(styles.topUsers, styles.cell)}>
        <Header styles={styles.header} label="Top users" />
        <Table data={userData} columns={COLUMNS} />
      </div>
    );
  }
}

export default TopUsers;
