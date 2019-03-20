import { action, computed } from 'mobx';
import { orderBy } from 'lodash';
import { Collection, } from 'lib/stores';
import currentProductStore from 'features/current_product/store';

class Alerts extends Collection {
  constructor(config = {}) {
    const endpoints = {
      load: `/app/products/${currentProductStore.id}/alerts`
    };

    super(Object.assign(config, { endpoints, }));
  }

  @action.bound
  loadEvents() {
    return this.load();
  }

  findByName (name) {
    return this.items.find(alert => alert.name === name);
  }

  getEvent (id) {
    return this.get(id);
  }

  getUnweighted (weighted) {
    return this.items.filter(alert => !weighted.includes(alert));
  }

  @computed
  get alphabetize () {
    return orderBy(this.items, alert => alert.name.toLowerCase(), 'asc');
  }
}

export default Alerts;
