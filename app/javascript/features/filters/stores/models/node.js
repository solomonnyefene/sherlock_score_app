import { observable, computed, action } from 'mobx';
import { Model } from 'lib/stores';
import { noop, isNil, omitBy, uniqueId } from 'lodash';
import Event from './event';
import Property from './property';
import Score from './score';
import Count from './count';
import Frequency from './frequency';
import SignedUpAt from './signed_up_at';
import LastActive from './last_active';
import ActivationRate from './activation_rate';
import { AND, OR } from '../../constants';

const FILTER_TYPES = {
  event: Event,
  property: Property,
  score: Score,
  score_trend: Score,
  signed_up_at: SignedUpAt,
  last_active: LastActive,
  group_trait: Property,
  count: Count,
  frequency: Frequency,
  account_events: Event,
  activation_rate: ActivationRate,
};

const VALID_NODE_TYPES = Object.keys(FILTER_TYPES).concat([AND, OR]);

class Node extends Model {
  nodeId = uniqueId('node_');
  isList = false;
  @observable
  parentNode;
  @observable
  type;
  @observable
  filter;

  constructor(props) {
    super(null, props);
    this.update(props);
  }

  @computed
  get isValid() {
    return this.hasValidType && this.hasValidFilter;
  }

  @computed
  get hasValidType() {
    return VALID_NODE_TYPES.includes(this.type);
  }

  @computed
  get hasValidFilter() {
    return !this.filter || this.filter.isValid;
  }

  @computed
  get requiresDateRange() {
    return true;
  }

  @computed
  get errorMessages() {
    return this.filter.errorMessages;
  }

  @computed
  get rootNode() {
    if (this.parentNode) {
      return this.parentNode.rootNode;
    }

    return this;
  }

  @computed
  get isRootNode() {
    return this === this.rootNode;
  }

  @computed
  get flattenedNodes() {
    if (FILTER_TYPES[this.type]) {
      return [this];
    }

    return [];
  }

  @computed
  get isNested() {
    return this.depth > 0;
  }

  @computed
  get depth() {
    if (this.parentNode) {
      return this.parentNode.depth + 1;
    }

    return 0;
  }

  @computed
  get isEmpty() {
    return false;
  }

  @computed
  get toObject() {
    return this.getObject();
  }

  // Uncomputed b/c inherited, see: https://github.com/mobxjs/mobx/issues/527
  getObject() {
    const js = this.isList ? {} : this.filter.toObject;

    js.type = this.type;

    if (!this.requiresDateRange) {
      js.date_range = null;
    }

    return omitBy(js, isNil);
  }

  @action
  setType = (type) => {
    const FilterModel = FILTER_TYPES[type];

    this.type = type;

    if (FilterModel) {
      this.filter = observable(new FilterModel({}));
    }
  };

  @action
  updateFilter = (attributes) => {
    console.log('UPDATING FILTER', attributes);
    if (attributes && this.filter) {
      this.filter.update(attributes);
    }
  };

  update = ({ type, ...attrs }) => {
    if (type) {
      this.setType(type);
    }

    this.updateFilter(attrs);
  };

  @action
  setParentNode = (node) => {
    this.parentNode = node;
  };

  @action
  nestNode = (list) => {
    const parent = this.parentNode;

    if (parent) {
      const type = parent.type === OR ? AND : OR;

      list.setOperator(type);
      list.addOperand(new Node(this.toObject));
      list.addOperand(new Node(this.toObject));
      parent.swapChild(this, list);

      return list;
    }

    return undefined;
  };

  @action
  swapChild = (child, newChild) => {
    if (this.operands) {
      const index = this.operands.indexOf(child);

      if (index !== -1) {
        this.operands[index] = newChild;
        newChild.setParentNode(this);
      }
    }
  };

  setOperator = noop;
}

export default Node;
