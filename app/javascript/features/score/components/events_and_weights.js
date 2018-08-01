import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, } from 'mobx-react';
import EventList from 'features/score/containers/event_list';
import WeightList from 'features/score/containers/weight_list';

import styles from 'features/score/components/events_and_weights.scss';

@observer
class EventsAndWeights extends Component {
  render () {
    return (
      <div className={styles.container}>
        <EventList />
        <WeightList />
      </div>
    )
  }
}

export default EventsAndWeights;
