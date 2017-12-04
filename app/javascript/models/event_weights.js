import { Collection } from 'backbone';
import EventWeight from './event_weight';

const EventWeights = Collection.extend({
  model: EventWeight,

  initialize (models, { product }) {
    this._product = product;
  },

  getWeights () {
    return this.invoke('getWeight');
  },

  getEvents () {
    return this.invoke('getEvent');
  },

  getFilters () {
    return this.invoke('getFilter');
  },

  /**
   * NOTE: Should scoring ever allow filters instead of particles, this should
   * be replaced.
   **/
  findByEvent (event) {
    return this.find(eventWeight => eventWeight.getEvent().id === event.id);
  }
});

export default EventWeights;
