import { action, observable } from 'mobx';

import { Collection } from 'lib/stores';
import { activationsPath } from 'features/activation/routes/helpers';

class Activations extends Collection {
  constructor(config = {}) {
    const endpoints = {
      load: ({ scoreId }) => activationsPath({ scoreId }),
      mutate: ({ scoreId }) => activationsPath({ scoreId })
    };

    super(Object.assign(config, { endpoints }));
  }

  initialDetailsFilter = {
    filter: {},
    steps: {
      include: [],
      exclude: []
    }
  };

  @action.bound
  loadActivations(scoreId) {
    return this.load({ scoreId });
  }

  @observable
  operands = {
    user: null,
    account: null
  };

  @observable
  detailsFilter = this.initialDetailsFilter;

  scopeOperands = scope => {
    return this.operands[scope];
  };

  @action
  setDetailsFilter = filters => {
    this.detailsFilter = filters;
  };

  @action
  resetDetailsFilter = () => {
    this.detailsFilter = this.initialDetailsFilter;
  };

  @action
  clearOperands = () => {
    this.operands = {
      user: null,
      account: null
    };
  };

  @action
  setOperands = (operands, scope) => {
    this.operands = {
      ...this.operands,
      [scope]: operands
    };
  };
}

export default Activations;
