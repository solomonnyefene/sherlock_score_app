import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';

import styles from './scatter_chart.scss';

import Avatar from 'components/avatar';
import Table from 'components/table/simple';
import Faker from 'faker';


const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 400
  },
  {
    name: 'Score',
    type: 'donut'
  }
];

class ScatterChart extends Component {
  constructor () {
    super();
    this.state = {
      userData: []
    };
  }

  componentDidMount () {
    let token = document.querySelector('[name=csrf-token]').getAttribute('content');

    fetch('/scores/1/top_users?limit=10000', {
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
            Math.round(row[1] * 100)
          ]);
        });

        this.setState({ userData });
      });
  }

  render () {
    const { userData } = this.state;

    return (
      <div className={styles.container}>
        <h2>Engagement score by tenure</h2>

        <div className={styles.chart}>
          <div className={styles.axis}>
            {[...Array(6)].map((num, index) => (
              <div key={index} className={styles.yAxis}>
                <div className={styles.label}>
                  {index * 20}
                </div>
              </div>
            ))}
            
            <h2 className={styles.yLabel}>Engagement score</h2>
          </div>

          <div className={styles.axis}>
            {[...Array(6)].map((num, index) => (
              <div key={index} className={styles.xAxis}>
                <div className={styles.label}>
                  {index * 125}
                </div>
              </div>
            ))}

            <h2 className={styles.xLabel}>Days since signup</h2>
          </div>

          {userData.map((user, index) => (
            <div
              className={styles.dot}
              key={index}
              style={{
                top: 100 - user[1] + '%',
                left: Faker.random.number(100) + '%'
              }}
            >
              <div className={styles.tooltip}>
                <div className={styles.email}>
                  <Avatar className={styles.avatar} email={user[0]} />
                  <span>
                    {user[0]}
                  </span>
                </div>
                <div className={styles.score}><strong>{Faker.random.number(100)}</strong> Engagement score</div>
                <div className={styles.signUp}><strong>{Faker.random.number(625)}</strong> Days since signup</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
}

export default ScatterChart;
