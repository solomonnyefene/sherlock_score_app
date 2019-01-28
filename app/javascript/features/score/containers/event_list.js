import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import orderBy from 'lodash/orderBy';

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

    if (score.events.includes(event.name)) {
      score.removeWeightedEvent(event.name);
    } else if (score.hasCapacity) {
      analytics.track('Event added to Score', {
        eventName: event.name
      });

      score.addWeightedEvent({ event: event.name, weight: 1 });
    }
  }

  render () {
    const { eventsStore, score } = this.props;
    const weighted = score.events;
    const events = eventsStore.events.items.map(event => ({
      id: event.name,
      name: event.name,
      count: event.count,
      isWeighted: weighted.includes(event.name),
    }));

    if (eventsStore.events.syncing) {
      return <p>Loading...</p>;
    }

    return (
      <EventList
        events={orderBy(events, 'count', 'desc')}
        atCapacity={!score.hasCapacity}
        onClick={event => this._toggleEvent(event)}
      />
    );
  }
}

export default EventListContainer;
