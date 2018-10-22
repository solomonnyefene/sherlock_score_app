import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import classNames from 'classnames';
import { findWhere } from 'underscore';

import styles from './details.scss';
import Select from 'components/km_select';
import Card from 'components/card';
import Graph from './graph';
import Traits from './traits';
import ActivityTable from './activity_table';
import Segments from 'components/segments';
import Avatar from 'components/avatar';
import lookup from 'decorators/simple_lookup';
import { track } from 'util/track';

const LOOKBACK_OPTIONS = [
  { name: 'Yesterday', key: 1 },
  { name: 'Last 7 days', key: 7 },
  { name: 'Last 30 days', key: 30 },
  { name: 'Last 90 days', key: 90 }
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
    scoresStore: MobxTypes.observableObject.isRequired,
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
    if (!this.props.lookup) return null;

    const {
      email,
      segments,
      traits,
      first_seen,
      last_seen,
      account
    } = this.props.lookup;
  
    const nameTrait = findWhere(traits, { name: 'name' }) || {};

    const scoreId = this.props.scoresStore.currentScoreId;

    return (
      <div className={styles.wrapper}>
        <div className={styles.left}>
          <Card>
            <div className={styles.photoContainer}>
              <Avatar
                email={email}
                size={75}
                className={styles.center}
              />
              <h1>{nameTrait.value || email}</h1>
              {nameTrait.value && <h2>{email}</h2>}
            </div>
            <Traits
              firstSeen={first_seen}
              lastSeen={last_seen}
              account={account}
              traits={traits}
              scoreId={scoreId}
            />
            <Segments scoreId={scoreId} segments={segments} label="user" />;
          </Card>
        </div>
        <div className={styles.right}>
          <Card className={styles.chartCard}>
            <Graph graphData={this.props.lookup}/>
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
                  userId={this.props.id}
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
