import React, { Component } from 'react';
import classNames from 'classnames';
import Table from 'components/table/simple';
import Subheading from 'components/layout/subheading';
import Heading from 'components/layout/heading';
import { numeric } from 'util/format';
import getEvents from 'components/decorators/get_events';

import styles from './index.scss';
import subheadingStyles from 'components/layout/subheading.scss';

import ScatterChart from './components/scatter_chart';

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 280,
    render: ({ id, email }) => ({ id, email })
  },
  {
    name: 'Score',
    type: 'donut',
    width: 150,
    render: ({ score }) => score
  }
];

@getEvents({ loader: 'Loading events...' })
export default class People extends Component {
  constructor () {
    super();

    this.handleQueryResult = this.handleQueryResult.bind(this)
    this.onSort = this.onSort.bind(this)

    this.state = {
      activeTab: 'overview',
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
    const { activeTab, eventIds, people, totalActiveUsers } = this.state
    const { product, events } = this.props
    const columns = [
      ...COLUMNS,
      ...eventIds.map(id => (
        {
          name: product.findEventByIndex(id).get('name'),
          width: 150,
          render: (row) => Math.floor(row[id])
        }
      ))
    ]

    const overviewLinkClass = classNames({ [subheadingStyles.active]: activeTab === 'overview' });
    const insightsLinkClass = classNames({ [subheadingStyles.active]: activeTab === 'insights' });

    const overviewClass = classNames({ [styles.hidden]: activeTab !== 'overview' });
    const insightsClass = classNames({ [styles.hidden]: activeTab !== 'insights' });

    return (
      <div>
        <Heading size="large">
          Users
          <Subheading>
            <a
              className={overviewLinkClass}
              onClick={() => this.setState({ activeTab:'overview' })}
            >Overview</a>
            <a
              className={insightsLinkClass}
              onClick={() => this.setState({ activeTab:'insights' })}
            >Insights</a>
          </Subheading>
        </Heading>

        <div className={styles.container}>

          <div className={styles.activeUsers}>
            <div className={overviewClass}>
              <Table onSort={this.onSort} data={people} columns={columns} fixedColumn={true} />
            </div>

            <div className={insightsClass}>
              <h1>791 Active Users</h1>
              { activeTab === 'insights' && <ScatterChart /> }
            </div>
          </div>
        </div>
      </div>
    );
  }
}
