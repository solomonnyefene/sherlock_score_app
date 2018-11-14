import { action, computed } from 'mobx';
import { orderBy } from 'lodash';
import { Collection, } from 'lib/stores';
import currentProductStore from 'features/current_product/store';

class Events extends Collection {
  constructor(config = {}) {
    const endpoints = {
      load: `/app/products/${currentProductStore.id}/events`
    };

    super(Object.assign(config, { endpoints, }));
  }

  @action.bound
  loadEvents() {
    return this.load();
  }

  findByName (name) {
    return this.items.find(event => event.name === name);
  }

  getEvent (id) {
    return this.get(id);
  }

  getUnweighted (weighted) {
    return this.items.filter(event => !weighted.includes(event));
  }

  @computed
  get alphabetize () {
    return orderBy(this.items, event => event.name.toLowerCase(), 'asc');
  }
}

export default Events;
