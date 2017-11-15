import React, { Component } from 'react';
import styles from './index.scss';

import FixedColumn from 'components/table/fixed_column';
import Heading from 'components/layout/heading';


export default class People extends Component {
  render() {
    return [
      <Heading>People</Heading>,
      <div className={ styles.container }>
        <div className={ styles.activeUsers }>
          <h1 className={ styles.count }>1337 Active Users</h1>
          <FixedColumn />
        </div>
      </div>
    ]
  }
}
