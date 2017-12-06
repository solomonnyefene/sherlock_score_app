import React, { Component } from 'react';
import styles from './details.scss';
import { Link } from 'react-router-dom';
import classNames from 'classnames';

import Hero from 'components/hero';
import Donut from 'components/donut';
import FixedTable from 'components/fixed_table';

export default class AccountDetails extends Component {
  render() {
    const {
      match: {
        params: { company }
      }
    } = this.props;

    // .people is a duplicate of the table on the People tab. Should be a component.
    return (
      <div>
        <Hero header={company} subHeader="Created 20 days ago" score={70} />

        <div className={styles.container}>
          <div className={classNames(styles.people, styles.cell)}>
            <h1 className={ styles.count }>
              <span className={ styles.activeUsers }>1,337 Active Users</span>
              <span className={ styles.totalUsers }>5,023 total</span>
            </h1>
            <FixedTable />
          </div>
        </div>
      </div>
    )
  }
}
