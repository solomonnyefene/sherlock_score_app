import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer } from 'mobx-react';
import { Link } from 'react-router-dom';
import classNames from 'classnames';
import filter from 'lodash/filter';
import isNil from 'lodash/isNil';

import Heading from 'components/layout/heading';
import TopUsers from 'features/activity/components/show/top_users';
import TopAccounts from 'features/activity/components/show/top_accounts';
import CountsOverTime from 'features/activity/components/show/counts_over_time';
import Select from 'components/km_select';
import { numeric, round } from 'util/format';
import lookup from 'decorators/simple_lookup';
import { injectStores } from 'lib/stores';
import styles from './details.scss';
import { activityPath, activityDetailPath } from 'features/activity/routes/helpers';

const LOOKBACK_OPTIONS = [
  { name: 'Today', key: 0 },
  { name: 'Yesterday', key: 1 },
  { name: 'Last 7 days', key: 7 },
  { name: 'Last 30 days', key: 30 },
];

const stores = {
  scoresStore: 'scoresStore'
};

const path = ({ id, lookback, scoresStore }) => {
  const defaultLookback = scoresStore.currentScore.lookback;
  const finalLookback = isNil(lookback) ? defaultLookback : lookback;

  return activityDetailPath({
    id,
    lookback: finalLookback
  });
};

const shouldUpdate = (prevProps, props) => (
  prevProps.id !== props.id
  || prevProps.lookback !== props.lookback
  || prevProps.currentScore.id !== props.currentScore.id
);

@injectStores(stores)
@observer
@lookup({ path, shouldUpdate })
class ActivityDetail extends Component {
  static contextTypes = {
    lastExport: PropTypes.string.isRequired,
  };

  static propTypes = {
    lookup: PropTypes.object,
    lookback: PropTypes.number,
  };

  static defaultProps = {
    lookup: {},
    lookback: 7,
  };

  constructor(props) {
    super(props);

    this.state = {
      lookback: props.currentScore.lookback,
    };
  };

  componentWillUpdate(nextProps) {
    analytics.track('Activity detail viewed', {
      "Event name": nextProps.lookup.name,
    });
  };

  _renderTile ({ name, value }) {
    return (
      <div key={name}>
        <span>{name}</span>
        <h2>{value}</h2>
      </div>
    );
  };

  onLookbackChange = ({ key }) => {
    const {
      id,
      scoresStore,
    } = this.props;

    this.setState({ lookback: key });

    this.props.reload({
      id,
      scoresStore,
      lookback: key,
    });
  };

  render() {
    const { lookup } = this.props;

    const {
      name = '',
      topUsers = [],
      topGroups = [],
      activeUsers = 0,
      totalEvents = 0,
      peopleOverTime = 0,
      occurrencesOverTime = 0,
      avgEventsPerUser = 0,
      avgScorePerUser = 0,
    } = lookup;

    const tiles = [
      { name: 'Total users', value: numeric(activeUsers) },
      { name: 'Total times', value: numeric(round(totalEvents, 0)) },
      { name: 'Times per user', value: round(avgEventsPerUser, 1) },
      { name: 'Avg score', value: round(avgScorePerUser * 100, 0) },
    ];

    const topAccounts = filter(topGroups || [], topGroup => topGroup.count > 0);

    return (
      <div>
        <Heading>
          <Link to={activityPath()}>
            Activity
          </Link>
          {` / ${name}`}
          <div className={styles.lookback}>
            <Select
              options={LOOKBACK_OPTIONS}
              value={this.state.lookback}
              onChange={this.onLookbackChange}
            />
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
              lastExport={this.context.lastExport}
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
    );
  };
}

export default ActivityDetail;
