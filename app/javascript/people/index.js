import React, { Component } from 'react';
import classNames from 'classnames';
import Table from 'components/table/simple';
import Heading from 'components/layout/heading';
import Faker from 'faker';
import TableWithQuery from 'views/query_boxes/table_with_query';
import IdentityResult from 'components/identity_result';
import QueryBox from 'views/query_boxes/query_box';
import QueryPaginator from 'components/query_paginator';
import { numeric } from 'util/format';
import queryMount from 'query/mount';
import getEvents from 'components/decorators/get_events';

import styles from './index.scss';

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

@getEvents({ loader: 'Loading events...' })
export default class People extends Component {
  constructor () {
    super();

    this.handleQueryResult = this.handleQueryResult.bind(this)
    this.onSort = this.onSort.bind(this)

    this.state = {
      eventIds: [],
      people: [],
      totalActiveUsers: 0,
      sortBy: 'score',
      sortDirection: 'DESC'
    };
  }

  componentDidMount () {
    let token = document.querySelector('[name=csrf-token]').getAttribute('content');

    fetch('/scores/1/people', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-CSRF-Token': token
      },
      credentials: 'same-origin'
    })
    .then(results => results.json())
    .then(this.handleQueryResult);
  }

  componentDidUpdate(prevProps, prevState) {
    const { sortBy, sortDirection } = this.state
    const { sortBy: prevSortBy, sortDirection: prevSortDirection } = prevState

    if (sortBy !== prevSortBy || sortDirection !== prevSortDirection) {
      let token = document.querySelector('[name=csrf-token]').getAttribute('content');

          fetch(`/scores/1/people?sort_by=${ sortBy }&sort_direction=${ sortDirection }`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'X-Requested-With': 'XMLHttpRequest',
              'X-CSRF-Token': token
            },
            credentials: 'same-origin'
          })
          .then(results => results.json())
          .then(this.handleQueryResult);
    }
  }

  handleQueryResult({ data: { eventIds, people, totalActiveUsers } }) {
    this.setState({ eventIds, people, totalActiveUsers });
  }

  onSort(index) {
    const { sortBy, sortDirection, eventIds } = this.state
    switch(index) {
      case 0:
        return this.setState({ sortBy: 'identity', sortDirection: (sortBy === 'identity' && sortDirection === 'DESC') ? 'ASC' : 'DESC'  })
      case 1:
        return this.setState({ sortBy: 'score', sortDirection: (sortBy === 'score' && sortDirection === 'DESC') ? 'ASC' : 'DESC'  })
      default:
        return this.setState({ sortBy: eventIds[index - 2], sortDirection: (sortBy === eventIds[index - 2] && sortDirection === 'DESC') ? 'ASC' : 'DESC' })
    }
  }

  render() {
    const { eventIds, people, totalActiveUsers } = this.state
    const { product, events } = this.props
    const columns = [
      ...COLUMNS,
      ...eventIds.map(id => ({ name: product.findEventByIndex(id).get('name') }))
    ]

    return (
      <div>
        <Heading>People</Heading>

        <div className={styles.container}>
          <div className={styles.activeUsers}>
            <div>
              <h1>{numeric(totalActiveUsers)} Active Users</h1>
              <Table onSort={this.onSort} data={people.map(([ id, ...p ]) => p)} columns={columns} fixedColumn={true} />
            </div>
          </div>
        </div>
      </div>
    );
  }
}
