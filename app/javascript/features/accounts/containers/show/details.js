import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import isUndefined from 'lodash/isUndefined';

import styles from './details.scss';
import DetailAvatarBox from 'components/detail_avatar_box';
import Card from 'components/card';
import TabbedView from 'components/tabbed_view';

import Graph from './graph';
import Segments from 'components/segments';
import UsersTable from 'features/users/containers/index/users_table';
import ActivityTable from 'features/users/containers/show/activity_table';
import Traits from './traits';
import lookup from 'decorators/simple_lookup';

const path = ({ id, scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/accounts/${id}`;
};

const shouldUpdate = (prevProps, props) => (
  (prevProps.currentScore.id !== props.currentScore.id)
  || (prevProps.id !== props.id)
);

@lookup({ path, shouldUpdate })
@observer
export default class AccountDetails extends Component {
  static propTypes = {
    lookup: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired
  };

  static defaultProps = {
    lookup: {}
  };

  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  }

  constructor (props) {
    super(props);
    
    analytics.track('Account detail page viewed');
  }

  render () {
    const { stripe_plan_id } = this.context.subscription
    const { id } = this.props;

    const {
      name,
      total_people_count,
      total_active_people_count,
      first_seen,
      last_seen,
      traits,
      segments,
      score_over_time,
      excluded,
      scoring_profile_events,
      overall_scored_events,
      recently_scored_events,
    } = this.props.lookup;

    const scoreId = this.props.scoresStore.currentScoreId;
    const scoreOverTime = excluded ? [] : score_over_time;

    const nameLabel = name || (!isUndefined(name) && id.toString());
    let email = 'none';

    if (name) {
      email = `@${name.toLowerCase().replace(/ /g,'')}.com`;
    }

    // Trial users will get hit with the pay wall so we don't worry about them.
    if (stripe_plan_id === 'watson_monthly' || stripe_plan_id === 'watson_annual') {
      return <Upgrade />
    }

    return (
      <div className={styles.wrapper}>
        <div className={styles.left}>
          <Card>
            <DetailAvatarBox
              scope="account"
              id={id}
              scoreId={scoreId}
              excluded={excluded}
              email={email}
              size={75}
              className={styles.center}
              title={nameLabel}
            />
            <Traits
              id={scoreId}
              firstSeen={first_seen}
              lastSeen={last_seen}
              traits={traits}
              totaPeopleCount={total_people_count}
              totalActivePeopleCount={total_active_people_count}
              scoringProfileEvents={scoring_profile_events}
              overallScoredEvents={overall_scored_events}
              recentlyScoredEvents={recently_scored_events}
              lookback={this.props.scoresStore.currentScore.lookback}
            />
            <Segments
              id={scoreId}
              segments={segments}
            />
          </Card>
        </div>
        <div className={styles.right}>
          <Card className={styles.chartCard}>
            <Graph
              id={id}
              scoreOverTime={scoreOverTime}
            />
          </Card>
          <Card className={styles.tableCard}>
            <TabbedView>
              <TabbedView.View tab="users" label="Users">
                <UsersTable account={id} />
              </TabbedView.View>
              <TabbedView.View tab="activity" label="Activity breakdown">
                <ActivityTable id={id} scope="accounts" />
              </TabbedView.View>
            </TabbedView>
          </Card>
        </div>
      </div>
    )
  }
}
