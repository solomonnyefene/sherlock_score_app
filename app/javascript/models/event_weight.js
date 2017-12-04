import { Model } from 'backbone';
import Filters from 'models/filters';

const EventWeight = Model.extend({
  initialize ({ filter }, { product }) {
    this._product = product;

    if (filter instanceof Filters.Filter) {
      this.set({ filter });
    } else {
      this.set({ filter: Filters.parse(filter, product) });
    }
  },

  getEvent () {
    const filter = this.getFilter();

    return this._product.findEventById(filter.get('event').id);
  },

  getFilter () {
    return this.get('filter');
  },

  getWeight () {
    return this.get('weight');
  },

  toJSON () {
    const filter = this.getFilter().toJSON();
    const weight = this.getWeight();

    return { filter, weight };
  }
});

export default EventWeight;
