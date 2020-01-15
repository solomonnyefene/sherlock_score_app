import { action, computed } from 'mobx';
import { orderBy } from 'lodash';
import { Collection } from 'lib/stores';
import currentProductStore from 'features/current_product/store';

class Workflows extends Collection {
  constructor(config = {}) {
    const endpoints = {
      load: `/app/products/${currentProductStore.id}/workflows`
    };

    super(Object.assign(config, { endpoints }));
  }

  @action.bound
  loadWorkflows() {
    return this.load();
  }
}

export default Workflows;
