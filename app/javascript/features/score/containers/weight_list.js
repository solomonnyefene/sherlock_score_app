import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { get } from 'lodash';
import WeightList from 'features/score/components/weight_list';
import { track } from 'util/track';

const stores = {
  eventsStore: 'eventsStore',
};

@injectStores(stores)
@observer
class WeightListContainer extends Component {
  static propTypes = {
    score: MobxTypes.observableObject.isRequired,
    eventsStore: MobxTypes.observableObject.isRequired,
  }

  handleChange ({ eventId, eventName, weight }) {
    const { score } = this.props;

    score.weigh({ event: eventId, weight });

    track('Event weighted', {
      'Event name': eventName,
      'Event weight': parseInt(weight, 10),
    });
  }

  render () {
    const { score, eventsStore } = this.props;
    const eventWeights = score.eventWeights.map(pair => {
      const event = eventsStore.events.get(pair.event);
      const name = get(event, 'name', '');

      return {
        weight: pair.weight,
        eventId: pair.event,
        eventName: name,
      };
    });

    return (
      <WeightList
        eventWeights={eventWeights}
        onChange={attrs => this.handleChange(attrs)}
      />
    );
  }
}

export default WeightListContainer;
