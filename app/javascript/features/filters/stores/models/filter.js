import { observable, computed } from 'mobx';
import { deepCamelizeKeys } from 'util/object';
import List from 'features/filters/stores/models/list';
import Node from 'features/filters/stores/models/node';

const FILTER_TYPES = {
  and: List,
  or: List,
  event: Node,
  property: Node,
  score: Node,
  score_trend: Node,
  signed_up_at: Node,
  last_active: Node,
  group_trait: Node,
  count: Node,
  activation_rate: Node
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
