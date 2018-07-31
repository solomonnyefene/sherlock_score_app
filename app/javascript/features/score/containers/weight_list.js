import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { get } from 'lodash';
import WeightList from 'features/score/components/weight_list';
import { track } from 'util/track';

const stores = {
  eventsStore: 'eventsStore',
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class WeightListContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    eventsStore: MobxTypes.observableObject.isRequired,
  }

  handleChange ({ eventId, eventName, weight }) {
    const { scoresStore } = this.props;
    const score = scoresStore.currentScore;

    score.weigh({ event: eventId, weight });

    track('Event weighted', {
      'Event name': eventName,
      'Event weight': parseInt(weight, 10),
    });
  }

  render () {
    const { scoresStore, eventsStore } = this.props;
    const eventWeights = scoresStore.currentScore.eventWeights.map(pair => {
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
