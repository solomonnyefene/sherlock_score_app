import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { omit, keys } from 'underscore';
import getScore from 'components/decorators/get_score'
import Heading from 'components/layout/heading';
import Tabs from './components/tabs';
import Overview from './components/overview';
import Insights from './components/insights';
import { get } from 'util/request_helpers';

import styles from './index.scss';

const NON_EVENT_COLUMNS = ['id', 'email', 'user_id', 'score'];

@getScore({ loader: <h1>Loading…</h1> })
export default class Users extends Component {
  state = {
    users: [],
    eventNames: [],
    total: 0
  };

  static propTypes = {
    score: PropTypes.object.isRequired
  };

  _fetchData ({ sortBy, sortDirection }) {
    const { score } = this.props;
    const url = `/scores/${score.id}/users?order=${sortDirection}&by=${sortBy}`;

    get(url, ({ users = [], total = 0 }) => {
      const [result = {}] = users;
      const eventNames = keys(omit(result, NON_EVENT_COLUMNS));

      this.setState({ users, eventNames, total });
    });
  }

  render() {
    const { score } = this.props
    const { users, eventNames, total } = this.state;
    const tabs = [
      {
        key: 'overview',
        name: 'Overview',
        render: () => (
          <div className={styles.activeUsers}>
            <Overview
              users={users}
              eventNames={eventNames}
              score={score}
              onSort={args => this._fetchData(args)}
            />
          </div>
        )
      },
      {
        key: 'insights',
        name: 'Insights',
        render: () => (
          <div className={styles.activeUsers}>
            <Insights total={total} />
          </div>
        )
      }
    ];

    return (
      <div>
        <Heading size="large">Users</Heading>
        <Tabs tabs={tabs} />
      </div>
    );
  }
}
