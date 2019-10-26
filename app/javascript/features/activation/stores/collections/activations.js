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

  initialDetailsFilterSegment = new Segment(
    null,
    extend({ filterValues: [] }, DEFAULT_SEGMENT)
  );

  detailsFilterSegment = {
    user: this.initialDetailsFilterSegment,
    account: this.initialDetailsFilterSegment
  };

  count = {
    user: 0,
    account: 0
  };

  detailsFilter = {
    user: this.initialDetailsFilter,
    account: this.initialDetailsFilter
  };

  @observable
  operands = {
    user: null,
    account: null
  };

  @action.bound
  loadActivations(scoreId) {
    return this.load({ scoreId });
  }

  scopeOperands = scope => {
    return this.operands[scope];
  };

  @action
  setDetailsFilter = (filters, scope) => {
    this.detailsFilter[scope] = filters;
  };

  @action
  setDetailsFilterSegment = (segment, scope) => {
    this.detailsFilterSegment[scope] = segment;
    console.log('segment', scope, this.detailsFilterSegment);
  };

  @action
  setCount = (count, scope) => {
    this.count[scope] = count;
  };

  @action
  resetDetailsFilter = scope => {
    this.detailsFilter[scope] = this.initialDetailsFilter;
    this.detailsFilterSegment[scope] = new Segment(
      null,
      extend({ filterValues: [] }, DEFAULT_SEGMENT)
    );
    this.count[scope] = 0;
  };

  @action
  resetDetailsSegment = scope => {
    this.detailsFilterSegment[scope] = new Segment(
      null,
      extend({ filterValues: [] }, DEFAULT_SEGMENT)
    );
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
