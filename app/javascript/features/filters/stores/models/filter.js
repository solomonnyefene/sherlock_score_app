import List from 'features/filters/stores/models/list';
import Node from 'features/filters/stores/models/node';
import { deepCamelizeKeys } from 'util/object';
import { observable, computed } from 'mobx';

const FILTER_TYPES = {
  activation_rate: Node,
  and: List,
  count: Node,
  event: Node,
  group_trait: Node,
  last_active: Node,
  or: List,
  property: Node,
  score: Node,
  account_events: Node,
  score_trend: Node,
  signed_up_at: Node,
  frequency: Node
};

class Filter extends Node {
  @observable
  options = {};
  @observable
  attributes = {};

  static parse(json) {
    if (json instanceof Node) {
      return json;
    }

    const FilterModel = FILTER_TYPES[json.type];
    return new FilterModel(deepCamelizeKeys(json));
  }
}

export default Filter;
