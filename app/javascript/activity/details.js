import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import classNames from 'classnames';
import Heading from 'components/layout/heading';
import TopUsers from './components/top_users';
import TopAccounts from './components/top_accounts';
import CountsOverTime from './components/counts_over_time';
import { toCapitalizedWords } from 'util/casing';
import { numeric, round } from 'util/format';
import getScore from 'components/decorators/get_score';
import lookup from 'decorators/lookup';
import Select from 'components/km_select';
import styles from './details.scss';

const urlParams = new URLSearchParams(window.location.search)
const LOOKBACK_OPTIONS = [
  { name: 'Yesterday', key: 1 },
  { name: 'Last 7 days', key: 7 },
  { name: 'Last 30 days', key: 30 },
]

@getScore({ loader: <h1>Loading...</h1> })
@lookup({
  id: 'activityQuery',
  path: ({ id, score }) => `/scores/${score.id}/event/${id}`,
  params: ({ id, score }) => ({
    lookback: urlParams.get('lookback') || score.getConfig().getLookbackInDays()
  }),
  loader: <h1>Loading...</h1>
})
class ActivityDetail extends Component {
  static propTypes = {
    event: PropTypes.array.isRequired,
    topUsers: PropTypes.array.isRequired,
    topAccounts: PropTypes.array.isRequired,
    occurrencesOverTime: PropTypes.array.isRequired,
    peopleOverTime: PropTypes.array.isRequired,
    lastExport: PropTypes.string.isRequired
  };

  componentWillUpdate(nextProps) {
    if (this.props.activityQuery.loading && !nextProps.activityQuery.loading) {
      const { event: { name } } = nextProps.activityQuery.data;
      analytics.track('Activity detail viewed', {
        "Event name": name
      });
    }
  }

  _renderTile ({ name, value }) {
    return (
      <div key={name}>
        <span>{name}</span>
        <h2>{value}</h2>
      </div>
    );
  }


  onLookbackChange ({ key }) {
    const { score, activityQuery: { params, updateParams } } = this.props
    updateParams({ lookback: key })
  }

  render() {
    const { score, activityQuery } = this.props
    const { lookback, event: { name, active_users, total_events, avg_score } = {}, topUsers, occurrencesOverTime, peopleOverTime, lastExport, topAccounts } = activityQuery.data

    if (activityQuery.loading) {
      return "Loading..."
    }

    const tiles = [
      { name: 'Total users', value: numeric(active_users) },
      { name: 'Total times', value: numeric(total_events) },
      { name: 'Times per user', value: round(total_events / active_users, 1) },
      { name: 'Avg score', value: round(avg_score * 100, 0) }
    ];

    return (
      <div>
        <Heading>
          <Link to="/activity">Activity</Link> / {name}
          <div className={styles.lookback}>
            <Select options={LOOKBACK_OPTIONS} onChange={e => this.onLookbackChange(e)} value={lookback} />
          </div>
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
