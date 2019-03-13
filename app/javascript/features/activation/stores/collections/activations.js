import { action } from 'mobx';

import { Collection } from 'lib/stores';
import { activationsPath } from 'features/activation/routes/helpers';

class Activations extends Collection {
  constructor(config = {}) {
    const endpoints = {
      load: activationsPath,
      mutate: activationsPath,
    };

    super(Object.assign(config, { endpoints, }));
  }

  @action.bound
  loadActivations() {
    return this.load();
  }
}

export default Activations;
