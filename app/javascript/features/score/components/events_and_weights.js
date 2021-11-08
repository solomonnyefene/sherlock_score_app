import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import EventList from 'features/score/components/event_list';
import WeightList from 'features/score/containers/weight_list';
import { withUseRole } from '../../../lib/hooks/useRole';
import styles from 'features/score/components/events_and_weights.module.scss';

@observer
class EventsAndWeights extends Component {
  static propTypes = {
    score: MobxTypes.observableObject.isRequired,
  };

  render() {
    const { score, checkPermission, checkScorePermission } = this.props;
    const [hasEditScore, hasDeleteScore, hasCreateScore] = checkPermission([
      'score:update',
      'score:delete',
      'score:create',
    ]);
    const [hasViewProfile, hasViewEditProfile] = checkScorePermission(score, [
      'view_profile',
      'view_edit_profile',
    ]);

    return (
      <div className={styles.container}>
        <EventList score={score} disabled={!hasViewEditProfile} />
        <WeightList score={score} disabled={!hasViewEditProfile} />
      </div>
    );
  }
}

export default withUseRole(EventsAndWeights);
