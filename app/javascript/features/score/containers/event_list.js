import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import EventList from 'features/score/components/event_list';

const stores = {
  eventsStore: 'eventsStore',
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class EventListContainer extends Component {
  static propTypes = {
    eventsStore: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  componentWillMount () {
    const { eventsStore } = this.props;

    if (!eventsStore.events.items.length) {
      eventsStore.events.load();
    }
  }

  _toggleEvent (event) {
    const { scoresStore } = this.props;
    const score = scoresStore.currentScore;
    const id = parseInt(event.id, 10);

    if (score.events.includes(id)) {
      score.removeWeightedEvent(id);
    } else {
      score.addWeightedEvent({ event: id, weight: 1 });
    }
  }

  render () {
    const { eventsStore, scoresStore } = this.props;
    const weighted = scoresStore.currentScore.events;
    const events = eventsStore.events.items.map(event => ({
      id: event.id,
      name: event.name,
      isWeighted: weighted.includes(event.id),
    }))

    if (eventsStore.events.syncing) {
      return <p>Loading...</p>;
    }

    return (
      <EventList
        events={events}
        onClick={event => this._toggleEvent(event)}
      />
    );
  }
}

export default EventListContainer;
