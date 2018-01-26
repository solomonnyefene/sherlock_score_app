import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import styles from './details.scss';
import classNames from 'classnames';

import Heading from 'components/layout/heading';
import Table from 'components/table/simple';

import Scores from 'collections/scores';
import getEvent from 'components/decorators/get_event';

import { toCapitalizedWords } from 'util/casing';
import { numeric, round } from 'util/format';

import TopUsers from './components/top_users';
import TopAccounts from '../dashboard/components/top_accounts';


@getEvent({ loader: <h1>Loading…</h1> })
class ActivityDetail extends Component {
  render() {
    const { event: { name, active_users, total_events, avg_score }, topUsers } = this.props;

    return (
      <div>
        <Heading><Link to="/activity">Activity</Link> / { name }</Heading>

        <div className={styles.container}>
          <div className={classNames(styles.stats, styles.cell)}>
            <div>
              <span>Total users</span>
              <h2>{numeric(active_users)}</h2>
            </div>
            <div>
              <span>Total times</span>
              <h2>{numeric(total_events)}</h2>
            </div>
            <div>
              <span>times per users</span>
              <h2>{round(total_events / active_users, 1)}</h2>
            </div>
            <div>
              <span>Avg score</span>
              <h2>{round(avg_score * 100, 0)}</h2>
            </div>
          </div>
          <div className={styles.topUsers}>
            <TopUsers topUsers={topUsers} />
          </div>
          <div className={styles.accounts}>
            <TopAccounts />
          </div>
        </div>
      </div>
    )
  }
}

export default ActivityDetail;
