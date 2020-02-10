import { action, computed } from 'mobx';
import { Collection } from 'lib/stores';
import currentProductStore from 'features/current_product/store';

class Actions extends Collection {
  constructor(config = {}) {
    const endpoints = {
      load: `/app/products/${currentProductStore.id}/workflows`
    };

    super(Object.assign(config, { endpoints }));
  }

  @action.bound
  loadActions() {
    return this.load();
  }
}

export default Actions;
