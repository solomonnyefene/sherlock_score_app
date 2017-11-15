import React, { Component } from 'react';
import styles from './details.scss';
import { Link } from 'react-router-dom';
import classNames from 'classnames';

import Hero from 'components/hero';
import Donut from 'components/donut';
import Table from 'components/table';

import Faker from 'faker';

const COLUMNS = [
  {
    name: 'Event',
    type: 'bold',
    size: 2
  },
  {
    name: 'Weight'
  },
  {
    name: 'Total Events'
  },
  {
    name: '% of Total Score',
    type: 'percent'
  }
]

const SEGMENTS = [
  [ 'Ran report', 88, 45, 80 ],
  [ 'Saved report', 77, 22, 44 ],
  [ 'Invited teammate', 55, 22, 21 ],
  [ 'Exported report', 40, 22, 44 ],
  [ 'Created campaign', 18, 22, 44 ]
];

export default class AccountDetails extends Component {
  render() {
    const {
      match: {
        params: { email }
      }
    } = this.props;

    const gender = ['men', 'women'][Math.floor(Math.random() * 2)];
    const profileInt = Math.floor(Math.random() * 75);
    const avatarUrl = `https://randomuser.me/api/portraits/${gender}/${profileInt}.jpg`;

    // .people is a duplicate of the table on the People tab. Should be a component.
    return (
      <div>
        <Hero header={Faker.name.findName()} subHeader={email} score={70} avatar={avatarUrl} />

        <div className={styles.container}>
          <div className={styles.stats}>
            <div className={styles.cell}>
              <h1>Segments</h1>
              <ul>
                <li>
                  <div className={styles.trait}>
                    <Link to="/segments">Engaged user</Link>
                  </div>
                </li>
              </ul>
            </div>
            
            <div className={styles.cell}>
              <h1>Traits</h1>
              <ul>
                <li>
                  <div className={styles.trait}>
                    Active users
                  </div>
                  <div className={styles.value}>
                    10
                  </div>
                </li>
                <li>
                  <div className={styles.trait}>
                    Avg score
                  </div>
                  <div className={styles.value}>
                    70 <Donut className={styles.donut} percent={70} radius={12} strokeWidth={6} showNum={false} />
                  </div>
                </li>
                <li>
                  <div className={styles.trait}>
                    Total users
                  </div>
                  <div className={styles.value}>
                    22
                  </div>
                </li>
                <li>
                  <div className={styles.trait}>
                    Created at
                  </div>
                  <div className={styles.value}>
                    2017-11-02
                  </div>
                </li>
              </ul>
            </div>
          </div>
          <div className={classNames(styles.people, styles.cell)}>
            <h1 className={ styles.breakdown }>Engagement score breakdown</h1>
            <Table columns={COLUMNS} data={SEGMENTS} />
          </div>
        </div>
      </div>
    )
  }
}
