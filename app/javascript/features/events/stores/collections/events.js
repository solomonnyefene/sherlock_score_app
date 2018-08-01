import { action, } from 'mobx';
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

  getEvent (id) {
    return this.get(id);
  }

  getUnweighted (weighted) {
    return this.items.filter(event => !weighted.includes(event));
  }
}

export default Events;
