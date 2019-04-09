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
  loadAlerts() {
    return this.load();
  }
}

export default Alerts;
