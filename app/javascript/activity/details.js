import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import classNames from 'classnames';
import Heading from 'components/layout/heading';
import TopUsers from './components/top_users';
import TopAccounts from './components/top_accounts';
import CountsOverTime from './components/counts_over_time';
import getEvent from 'components/decorators/get_event';
import { toCapitalizedWords } from 'util/casing';
import { numeric, round } from 'util/format';

import styles from './details.scss';

@getEvent()
class ActivityDetail extends Component {
  static propTypes = {
    event: PropTypes.array.isRequired,
    topUsers: PropTypes.array.isRequired,
    topAccounts: PropTypes.array.isRequired,
    occurrencesOverTime: PropTypes.array.isRequired,
    peopleOverTime: PropTypes.array.isRequired,
    lastExport: PropTypes.string.isRequired
  };

  componentDidMount() {
    const { event: { name } } = this.props;
    analytics.track('Activity detail viewed', {
      "Event name": name
    });
  }

  _renderTile ({ name, value }) {
    return (
      <div key={name}>
        <span>{name}</span>
        <h2>{value}</h2>
      </div>
    );
  }

  render() {
    const { score, event: { name, active_users, total_events, avg_score }, topUsers, occurrencesOverTime, peopleOverTime, lastExport, topAccounts } = this.props;
    const tiles = [
      { name: 'Total users', value: numeric(active_users) },
      { name: 'Total times', value: numeric(total_events) },
      { name: 'Times per user', value: round(total_events / active_users, 1) },
      { name: 'Avg score', value: round(avg_score * 100, 0) }
    ];

    // We must have an easier way to get this...
    const lookback = score.get('config').get('lookback') / 24 / 60 / 60 / 1000;

    return (
      <div>
        <Heading>
          <Link to="/activity">Activity</Link> / {name}
          <span className={styles.lookback}>last {lookback} {lookback === 1 ? 'day' : 'days'}</span>
        </Heading>

        <div className={styles.container}>
          <div className={classNames(styles.stats, styles.cell)}>
            {tiles.map(this._renderTile)}
          </div>
          <div className={classNames(styles.overTime, styles.cell)}>
            <CountsOverTime
              occurrencesOverTime={occurrencesOverTime}
              peopleOverTime={peopleOverTime}
              lastExport={lastExport}
            />
          </div>
          <div className={styles.topUsers}>
            <TopUsers topUsers={topUsers} />
          </div>
          <div className={styles.accounts}>
            <TopAccounts topAccounts={topAccounts} />
          </div>
        </div>
      </div>
    )
  }
}

export default ActivityDetail;
