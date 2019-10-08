import { action, observable } from 'mobx';
import extend from 'lodash/extend';

import { Collection } from 'lib/stores';
import { activationsPath } from 'features/activation/routes/helpers';
import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import Segment from 'features/segments/stores/models/segment';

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

  detailsFilterSegment = new Segment(null, extend({ filterValues: [] }, DEFAULT_SEGMENT))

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

  setDetailsFilterSegment = segment => {
    this.detailsFilterSegment = segment;
  }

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
