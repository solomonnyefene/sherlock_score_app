import { action, computed } from 'mobx';
import { orderBy } from 'lodash';
import { Collection, } from 'lib/stores';
import currentProductStore from 'features/current_product/store';

class Traits extends Collection {
  constructor(config = {}) {
    const endpoints = {
      load: `/app/products/${currentProductStore.id}/traits`
    };

    super(Object.assign(config, { endpoints, }));
  }

  @action.bound
  loadTraits() {
    return this.load();
  }

  @computed get user () {
    return this.items.filter(item => item.scope === 'user');
  }

  @computed get group () {
    return this.items.filter(item => item.scope === 'group');
  }

  getTrait (id) {
    return this.get(id);
  }

  @computed
  get alphabetize () {
    return orderBy(this.items, trait => trait.name.toLowerCase(), 'asc');
  }
}

export default Traits;
