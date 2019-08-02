import { action } from 'mobx';

import { Collection } from 'lib/stores';
import { activationsPath } from 'features/activation/routes/helpers';

class Activations extends Collection {
  constructor(config = {}) {
    const endpoints = {
      load: ({ scoreId }) => activationsPath({ scoreId }),
      mutate: ({ scoreId }) => activationsPath({ scoreId }),
    };

    super(Object.assign(config, { endpoints, }));
  }

  @action.bound
  loadActivations(scoreId) {
    return this.load({ scoreId });
  }
}

export default Activations;
