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
  detailsFilter = {
    filter: 0,
    type: 'and',
    operands: []
  };

  @action
  setDetailsFilter = filters => {
    this.detailsFilter = {
      ...this.detailsFilter,
      operands: filters,
      filter: this.detailsFilter.filter + 1
    };
  };

  scopeOperands = scope => {
    return this.operands[scope];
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
