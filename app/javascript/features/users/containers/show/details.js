import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import find from 'lodash/find';

import styles from './details.scss';
import Select from 'components/km_select';
import Card from 'components/card';
import Graph from './graph';
import Traits from './traits';
import ActivityTable from './activity_table';
import Segments from 'components/segments';
import DetailAvatarBox from 'components/detail_avatar_box';
import lookup from 'decorators/simple_lookup';
import { track } from 'util/track';

const LOOKBACK_OPTIONS = [
  { name: 'Today', key: 0 },
  { name: 'Yesterday', key: 1 },
  { name: 'Last 7 days', key: 7 },
  { name: 'Last 30 days', key: 30 },
  { name: 'Last 90 days', key: 90 },
  { name: 'Ever', key: -1 }
];

const path = ({ id, scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/active_users/${id}`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
);

@lookup({ path, shouldUpdate })
@observer
export default class UserDetails extends Component {
  static propTypes = {
    lookup: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired
  };

  static defaultProps = {
    lookup: {}
  };

  state = {
    lookback: 7
  };

  componentDidMount () {
   track('Person detail page viewed');
  }

  onLookbackChange = ({ key }) => {
    this.setState({ lookback: key })
  };

  render () {
    const { id } = this.props

    const {
      email,
      tracking_id,
      segments,
      traits,
      first_seen,
      last_seen,
      account,
      score_over_time,
      score,
      excluded,
      status,
      scoring_profile_events,
      overall_scored_events,
      recently_scored_events
    } = this.props.lookup;

    if (status && status === 404) {
      return `Could not find user with ID ${id}`
    }

    const nameTrait = find(traits, { name: 'name' }) || {};

    const scoreId = this.props.scoresStore.currentScoreId;
    const scoreOverTime = excluded ? [] : score_over_time;

    console.log(this.props.scoresStore)

    return (
      <div className={styles.wrapper}>
        <div className={styles.left}>
          <Card>
            <DetailAvatarBox
              scope="user"
              id={this.props.id}
              scoreId={scoreId}
              excluded={excluded}
              email={email}
              size={75}
              className={styles.center}
              title={nameTrait.value || email || tracking_id}
              subtitle={nameTrait.value ? email : ''}
            />
            <Traits
              firstSeen={first_seen}
              lastSeen={last_seen}
              account={account}
              traits={traits}
              scoreId={scoreId}
              scoringProfileEvents={scoring_profile_events}
              overallScoredEvents={overall_scored_events}
              recentlyScoredEvents={recently_scored_events}
              lookback={this.props.scoresStore.currentScore.lookback}
            />
            <Segments scoreId={scoreId} segments={segments} label="user" />
          </Card>
        </div>
        <div className={styles.right}>
          <Card className={styles.chartCard}>
            <Graph scoreOverTime={scoreOverTime} score={score} />
          </Card>
          <Card className={styles.tableCard}>
            <div className={styles.tableContainer}>
              <div className={styles.tableTitle}>
                <h5>Activity breakdown</h5>
                <div className={styles.selectContainer}>
                  <Select
                    options={LOOKBACK_OPTIONS}
                    value={this.state.lookback}
                    onChange={this.onLookbackChange}
                  />
                </div>
              </div>
              <div className={styles.tableBody}>
                <ActivityTable
                  userId={id}
                  lookback={this.state.lookback}
                />
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }
}
