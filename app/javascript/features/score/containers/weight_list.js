import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import WeightList from 'features/score/components/weight_list';
import { track } from 'util/track';

@observer
class WeightListContainer extends Component {
  static propTypes = {
    score: MobxTypes.observableObject.isRequired,
  };

  handleChange({ eventId, eventName, weight }) {
    const { score } = this.props;

    score.weigh({ event: eventId, weight });

    track('Event weighted', {
      'Event name': eventName,
      'Event weight': parseInt(weight, 10),
    });
  }

  render() {
    const { score } = this.props;
    const eventWeights = score.eventWeights.map((pair) => ({
      weight: pair.weight,
      eventId: pair.event,
      eventName: pair.event,
    }));

    return (
      <WeightList
        score={score}
        disabled={this.props.disabled}
        eventWeights={eventWeights}
        onChange={(attrs) => this.handleChange(attrs)}
      />
    );
  }
}

export default WeightListContainer;
