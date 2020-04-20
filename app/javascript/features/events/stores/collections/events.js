import api from 'api';
import { action, computed } from 'mobx';
import { orderBy } from 'lodash';
import { Collection } from 'lib/stores';
import { scoresStore } from 'features/stores';
import currentProductStore from '../../../current_product/store';

class Events extends Collection {
  constructor(config = {}) {
    let load = '/app';
    if (scoresStore.currentScoreId) {
      load += `/scores/${scoresStore.currentScoreId}`;
    } else {
      load += `/products/${currentProductStore.id}`;
    }
    load += '/event_list';

    const endpoints = {
      load,
    };

    super(Object.assign(config, { endpoints }));
  }

  @action.bound
  loadEvents({ cached = false, loadAll = false } = {}) {
    if (loadAll) {
      return this.loadAll();
    }
    return cached
      ? (this.items.length && this.items) || this.load()
      : this.load();
  }

  @action
  loadAll() {
    this.reset();
    this.syncing = true;

    return api
      .get('/app/event_list')
      .then(this.loadSuccess)
      .catch(this.syncError);
  }

  findByName(name) {
    return this.items.find((event) => event.name === name);
  }

  getEvent(id) {
    return this.get(id);
  }

  getUnweighted(weighted) {
    return this.items.filter((event) => !weighted.includes(event));
  }

  @computed
  get alphabetize() {
    return orderBy(this.items, (event) => event.name.toLowerCase(), 'asc');
  }
}

export default Events;
