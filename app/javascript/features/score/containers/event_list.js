import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import EventList from 'features/score/components/event_list';

const stores = {
  eventsStore: 'eventsStore',
};

@injectStores(stores)
@observer
class EventListContainer extends Component {
  static propTypes = {
    eventsStore: MobxTypes.observableObject.isRequired,
    score: MobxTypes.observableObject.isRequired,
  };

  componentWillMount () {
    const { eventsStore } = this.props;

    if (!eventsStore.events.items.length) {
      eventsStore.events.load();
    }
  }

  _toggleEvent (event) {
    const { score } = this.props;
    const id = parseInt(event.id, 10);

    if (score.events.includes(id)) {
      score.removeWeightedEvent(id);
    } else if (score.hasCapacity) {
      analytics.track('Event added to Score', {
        eventName: event.name
      });

      score.addWeightedEvent({ event: id, weight: 1 });
    }
  }

  render () {
    const { eventsStore, score } = this.props;
    const weighted = score.events;
    const events = eventsStore.events.items.map(event => ({
      id: event.id,
      name: event.name,
      isWeighted: weighted.includes(event.id),
    }));

    if (eventsStore.events.syncing) {
      return <p>Loading...</p>;
    }

    return (
      <EventList
        events={events}
        atCapacity={!score.hasCapacity}
        onClick={event => this._toggleEvent(event)}
      />
    );
  }
}

export default EventListContainer;
