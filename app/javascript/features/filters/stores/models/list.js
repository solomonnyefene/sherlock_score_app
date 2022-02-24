import { observable, computed, action, set } from 'mobx';
import { every, without, invokeMap, map } from 'lodash';
import Period from 'features/date_picker/stores/models/period';
import Node from './node';
import { AND, OR, THEN, DEFAULT_DATE_RANGE } from '../../constants';

const FILTER_TYPES = {
  event: Node,
  property: Node,
  score: Node,
  score_trend: Node,
  signed_up_at: Node,
  last_active: Node,
  group_trait: Node,
  count: Node,
  frequency: Node,
  account_events: Node,
  activation_rate: Node
};

class List extends Node {
  isList = true;
  @observable
  type = AND;
  @observable
  operands = [];
  @observable
  options = {};
  @observable
  dateRange;

  constructor({ type, operands, dateRange = DEFAULT_DATE_RANGE, ...props }) {
    super(props);

    this.setOperator(type);
    this.dateRange = observable(new Period(null, dateRange));

    if (operands) {
      operands.map(operand => this.createFilterOperand(operand));
    }
  }

  @computed
  get isValid() {
    return !this.isEmpty && this.hasValidOperands && this.hasValidDateRange;
  }

  @computed
  get requiresDateRange() {
    return false;
  }

  @computed
  get hasValidDateRange() {
    return !this.requiresDateRange || this.dateRange.isValid;
  }

  @computed
  get hasValidOperands() {
    return every(this.operands, 'isValid');
  }

  // eslint-disable-next-line class-methods-use-this
  @computed
  get errorMessages() {
    return [];
  }

  @computed
  get isEmpty() {
    return this.operands.length === 0;
  }

  @computed
  get hasMany() {
    return this.operands.length > 1;
  }

  @computed
  get flattenedNodes() {
    return this.operands.reduce(
      (memo, operand) => memo.concat(operand.flattenedNodes),
      []
    );
  }

  @computed
  get toObject() {
    const js = {
      ...super.getObject(),
      operands: map(this.operands, 'toObject')
    };

    if (this.requiresDateRange) {
      js.date_range = this.dateRange.toObject;
    }

    return js;
  }

  @action
  setOperator = operator => {
    this.type = operator;

    if (this.type !== THEN) {
      invokeMap(this.operands, 'setOperator', this.type === AND ? OR : AND);
    }
  };

  @action
  addOperand = operand => {
    if (operand instanceof Node) {
      operand.setParentNode(this);
      this.operands.push(operand);
    }

    return undefined;
  };

  @action
  createFilterOperand = attributes => {
    const Model = FILTER_TYPES[attributes.type];

    if (Model) {
      const operand = new Model(attributes);
      this.addOperand(operand);

      return operand;
    }

    return undefined;
  };

  @action
  removeOperand = operand => {
    this.operands = without(this.operands, operand);
    operand.setParentNode(null);

    if (!this.isRootNode && this.operands.length === 0) {
      this.parentNode.removeOperand(this);
    }

    if (!this.isRootNode && this.operands.length === 1) {
      this.parentNode.swapChild(this, this.operands[0]);
    }
  };

  @action
  setChildDateRanges = dateRange => {
    this.flattenedNodes.map(operand => operand.update({ dateRange }));
  };

  @action
  update = attributes => {
    set(this, attributes);
  };
}

FILTER_TYPES.and = List;
FILTER_TYPES.or = List;

export default List;
