import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import EventList from 'features/score/containers/event_list';
import WeightList from 'features/score/containers/weight_list';

import styles from 'features/score/components/events_and_weights.module.scss';

@observer
class EventsAndWeights extends Component {
  static propTypes = {
    score: MobxTypes.observableObject.isRequired,
  };

  render () {
    const { score } = this.props;

    return (
      <div className={styles.container}>
        <EventList score={score} />
        <WeightList score={score} />
      </div>
    )
  }
}

export default EventsAndWeights;
