import _ from 'underscore';
import Backbone from 'backbone';
import { createClass } from 'util/classify';
import ValidationContext from 'util/validation_context';
import Period from 'models/period';
import BaseMixin from './filters_mixins/base_mixin';
import EventMixin from './filters_mixins/event_mixin';
import PropertyMixin from './filters_mixins/property_mixin';
import FrequencyMixin from './filters_mixins/frequency_mixin';
import FunnelDisallowedMixin from './filters_mixins/funnel_disallowed_mixin';
import DateRangeMixin from './filters_mixins/date_range_mixin';
import RawDateRangeMixin from './filters_mixins/raw_date_range_mixin';
import ValueMixin from './filters_mixins/value_mixin';
import EventWithPropertyMixin from './filters_mixins/event_with_property_mixin';
import CohortMixin from './filters_mixins/cohort_mixin';
import ABTestMixin from './filters_mixins/ab_test_mixin';
import PathMixin from './filters_mixins/path_mixin';
import PopulationMixin from './filters_mixins/population_mixin';
import ProxyParticleMixin from './filters_mixins/proxy_particle_mixin';
import ProxyParticle from 'models/proxy_particle';
import ScoreMixin from './filters_mixins/score_mixin';
import { mapKeys } from 'util/object';

const V2_TO_V3_MAPPINGS = {
  comparisonMode: 'comparison_mode',
  comparisonRangeMax: 'comparison_range_max',
  comparisonRangeMin: 'comparison_range_min',
  comparisonString: 'comparison_string',
  dateRange: 'date_range',
  frequencyOccurrence: 'frequency_occurrence',
  frequencyValue: 'frequency_value',
  withProperty: 'with_property',
  firstEver: 'first_ever',
  scopes: 'scopes'
};

const V3_TO_V2_MAPPINGS = _.invert(V2_TO_V3_MAPPINGS);

// Filter scopes
const USER = 'user';
const ACCOUNT = 'account';

// Filter list types
const AND = 'and';
const OR = 'or';
const THEN = 'then';
const VS = 'vs';

const Filters = (function () {
  'use strict';

  var VERSION = 2;

  var Node, List, Filter,
      nodeTypes = {},
      filterMixins = {},
      ALL_PROPERTY_NAMES = [];

  function generateUniqueId () {
    return _.uniqueId('filter_');
  }

  function isListType (type) {
    return nodeTypes[type] === List;
  }

  Node = createClass({
    setParentNode: function (node) {
      this.parentNode = node;
    },

    getRootNode: function () {
      if (this.parentNode) {
        return this.parentNode.getRootNode();
      }

      return this;
    },

    isRootNode: function () {
      return this === this.getRootNode();
    },

    getParentNodes () {
      const nodes = [];
      let nextNode = this.parentNode;

      while (nextNode) {
        nodes.push(nextNode);
        nextNode = nextNode.parentNode;
      }

      return nodes;
    },

    hasNestedChildren: function () {
      return false;
    },

    /**
     * Flattens a list by recursively removing any lists that only have a single
     * operand. Only List#flatten is implemented, all other Nodes are assumed to
     * already be flattened.
     *
     * @return {Node} - returns this, since all non-List nodes are flat
     */
    flatten: function () {
      return this;
    },

    inverse: function () {
      // do nothing by default
    },

    getScope: function() {
      return this.getRootNode().scope;
    },

    setScope: function(scope) {
      this.getRootNode().scope = scope;
      this._bubbleEvent('scope_changed');
      this._changed();
    },

    getOptions: function () {
      return this.getRootNode().options;
    },

    getOption: function (option) {
      return this.getOptions()[option];
    },

    setOption: function (option, value) {
      var options = this.getOptions();
      options[option] = value;
    },

    getFlattenedNodes: function () {
      return [];
    },

    getFlattenedDateRanges () {
      return this.getFlattenedNodes().map(node => node.get('dateRange'));
    },

    hasUniformDateRanges () {
      const [firstDate, ...remainingDates] = _.compact(this.getFlattenedDateRanges());

      if (!firstDate) {
        return true;
      }

      const humanized = firstDate.humanize();
      return !remainingDates.find(date => date.humanize() !== humanized);
    },

    setOperator: function () {
      // purposefully empty: only a meaningful method on lists
    },

    getDepth: function () {
      if (this.parentNode) {
        return this.parentNode.getDepth() + 1;
      } else {
        return 0;
      }
    },

    isEmpty: function () {
      return false; // assume any non-List filter is never empty
    },

    serialize: function () {
      return JSON.stringify(this.toHash(), undefined, 2);
    },

    isList: function () {
      return false;
    },

    isItem: function () {
      return true;
    },

    pick: function () {
      let args = _.flatten([].concat(arguments));

      return args.reduce((hash, attribute) => {
        hash[attribute] = this.get(attribute);
        return hash;
      }, {});
    },

    nestNode: function () {
      var operator, list,
          parentNode = this.parentNode;

      if (parentNode) {
        operator = parentNode.type === OR ? AND : OR;
        list = new List({
          operands: [this],
          type:  operator
        });

        parentNode._swapChild(this, list);

        return list;
      }
    },

    _swapChild: function (child, newChild) {
      var index;

      if (this.operands) {
        index = this.operands.indexOf(child);

        if (index !== -1) {
          this.operands[index] = newChild;
          newChild.setParentNode(this);
          this._changed();
        }
      }
    },

    _changed: function () {
      this.trigger('change', this);
      this.treeChanged();
    },

    treeChanged: function () {
      this._bubbleEvent('treeChanged');
    },

    _bubbleEvent: function (name) {
      var rootNode = this.getRootNode(),
          args = [name, this].concat(_.rest(arguments));

      rootNode.trigger.apply(rootNode, args);
    },

    toHash: function () {
      var hash = {};

      if (this.type) {
        hash.type = this.type;
      }

      return mapKeys(hash, V2_TO_V3_MAPPINGS);
    },

    toJSON: function () {
      var data = this.toHash();

      if (this.isRootNode()) {
        data.version = VERSION;
        data.scope = this.scope;
        data.options = this.options;
      }

      return data;
    },

    validate: function () {
      return true;
    }
  });

  _.extend(Node.prototype, Backbone.Events);

  List = Node.extend({
    constructor: function (attrs, parentNode) {
      attrs = attrs || {};

      this.type = attrs.type || AND;
      this.operands = [];
      this.scope = attrs.scope || USER;
      this.options = {};

      if (attrs.dateRange) {
        this.dateRange = Period.parse(attrs.dateRange);
      }

      if (parentNode instanceof Node) {
        this.setParentNode(parentNode);
      }

      _.each(attrs.operands, this.addOperand, this);

      this.cid = generateUniqueId();
    },

    getFlattenedNodes: function () {
      return _.reduce(this.operands, function (memo, operand) {
        return memo.concat(operand.getFlattenedNodes());
      }, []);
    },

    hasNestedChildren: function () {
      return _.any(this.operands, operand => operand.isList() && !operand.isEmpty());
    },

    /**
     * Flattens a list by recursively removing any lists that only have a single
     * operand. A simple example using arrays to represent lists:
     *
     * Input: [[[[a]]], b]
     * Output: [a, b]
     *
     * @return {Node} - the flattened node (might be a this or another Node)
     */
    flatten: function () {
      this.flattenOperands();

      if (this.operands.length === 1) {
        let child = this.operands[0];
        this.removeOperand(child);

        if (this.parentNode) {
          this.parentNode._swapChild(this, child);
        }

        return child;
      } else {
        return this;
      }
    },

    flattenOperands: function () {
      this.operands = this.operands.map(operand => {
        const node = operand.flatten();
        node.setParentNode(this);
        return node;
      });
    },

    inverse: function () {
      switch (this.type) {
        case AND:
          this.type = OR;
          break;

        case OR:
          this.type = AND;
          break;
      }

      _.invoke(this.operands, 'inverse');
    },

    get: function (key) {
      switch (key) {
        case 'dateRange':
        case 'type':
          return this[key];

        case 'operands':
          return this.operands.slice();
      }
    },

    getOperandLength () {
      return this.operands.reduce((accumulator, operand) => {
        return accumulator + operand.getFlattenedNodes().length;
      }, 0);
    },

    set: function (attrs) {
      if (attrs.type && filterMixins.hasOwnProperty(attrs.type)) {
        this.type = attrs.type;
      }

      if (attrs.dateRange) {
        this.dateRange = attrs.dateRange;
      }

      if (attrs.scopes) {
        this.scopes = attrs.scopes
      }

      this._changed();
    },

    setOperator: function (operator, silent) {
      if (isListType(operator)) {
        this.type = operator;

        if (this.type !== THEN) {
          this._swapChildOperators();
        }

        if (!silent) {
          this._changed();
        }
      }
    },

    setChildDateRanges: function (dateRange) {
      const operands = this.getFlattenedNodes();

      operands.map(operand => operand.set({ dateRange }));
    },

    _swapChildOperators: function () {
      var oppositeOperator = this.type === AND ? OR : AND;

      _.each(this.operands, function (operand) {
        operand.setOperator(oppositeOperator, true);
      });
    },

    getOperator: function () {
      return this.type;
    },

    addOperand: function (operand, silent) {
      if (operand instanceof Node) {
        operand.setParentNode(this);
        this.operands.push(operand);

        if (!silent) {
          this._bubbleEvent('operand_added');
          this._changed();
        }
      }
    },

    createFilterOperand: function (attrs) {
      var operand = new Filter(attrs, this);
      this.addOperand(operand);
      return operand;
    },

    removeOperand: function (operand) {
      this.operands = _.without(this.operands, operand);
      operand.setParentNode(null);

      if (!this.isRootNode()) {
        if (this.operands.length === 0) {
          this.parentNode.removeOperand(this);
        } else if (this.operands.length === 1) {
          const [operand] = this.operands;

          this.parentNode._swapChild(this, operand);
        }
      }

      this._bubbleEvent('operand_removed');
      this._changed();
    },

    moveOperandToIndex: function (operand, index) {
      let operands = _.without(this.operands, operand);
      operands.splice(index, 0, operand);
      this.operands = operands;
      operand.setParentNode(this);

      this._changed();
    },

    indexOf: function (operand) {
      return this.operands.indexOf(operand);
    },

    isList: function () {
      return true;
    },

    isItem: function () {
      return false;
    },

    isEmpty: function () {
      return this.operands.length === 0;
    },

    isValid: function () {
      const operandsValid = _.all(this.operands, operand => operand.isValid());
      const requiresDateRange = this.type === THEN && this.dateRange;
      const hasValidDateRange = requiresDateRange ? this.dateRange.isValid() : true;

      return operandsValid && !this.isEmpty() && hasValidDateRange;
    },

    validate: function () {
      const validationContext = new ValidationContext(this);
      const operandsValid = this.operands.map(operand => operand.validate());
      const allOperandsValid = _.reject(operandsValid).length === 0;
      let dateRangeIsValid = true;

      if (this.isEmpty()) {
        validationContext.addError('operands', 'Please add at least one condition.');
      } else if (this.type === THEN && this.dateRange) {
        dateRangeIsValid = this.dateRange.isValid();
        if (!dateRangeIsValid) {
          validationContext.addError('dateRange', this.dateRange.validationError);
        }
      }

      validationContext.execute();

      return allOperandsValid && dateRangeIsValid && validationContext.isValid();
    },

    hasZeroWidthCondition () {
      const operandWidths = _.invoke(this.operands, 'hasZeroWidthCondition');

      if (this.operands.length === 0) {
        return false;
      }

      switch (this.type) {
        case AND:
        case THEN:
          return _.every(operandWidths);
        case OR:
          return _.any(operandWidths);
        default:
          return false;
      }
    },

    toHash: function () {
      var hash = {
        operands: _.map(this.operands, function (operand) {
          return operand.toHash();
        })
      };

      // dateRange is only used for list nodes
      const isDateRangeType = this.type === THEN || this.type === VS;
      if (isDateRangeType && this.dateRange) {
        hash.dateRange = this.dateRange.toJSON();
      }

      hash = _.extend(Node.prototype.toHash.call(this), hash);

      return mapKeys(hash, V2_TO_V3_MAPPINGS);
    }
  });

  Filter = Node.extend({
    constructor: function (attrs, parentNode) {
      attrs = mapKeys(attrs, V3_TO_V2_MAPPINGS);
      this.type = 'none';
      this.scope = "";
      this.options = {};
      this._attributes = {};
      this._initialized = false;

      if (parentNode instanceof Node) {
        this.setParentNode(parentNode);
      }

      if (attrs) {
        this.set(attrs);
      }

      this._initialized = true;
      this.cid = generateUniqueId();
    },

    getFlattenedNodes: function () {
      return [this];
    },

    hasMixin: function (mixinName) {
      return _.contains(this._mixinNames(), mixinName);
    },

    inverse: function () {
      this.set({ negate: !this.get('negate') });
    },

    get: function (key) {
      if (key === 'type') {
        return this.type;
      } else {
        return this._attributes[key];
      }
    },

    getAttributes: function () {
      return _.extend({ type: this.type }, this._attributes);
    },

    set: function (attrs) {
      if (attrs.type && filterMixins.hasOwnProperty(attrs.type)) {
        this.type = attrs.type;

        _.defaults(this._attributes, this._filterMixin().getDefaultAttributes(this));
      }

      _.each(attrs, function (value, key) {
        if (key !== 'type') {
          this._setValue(key, value, true);
          this._bubbleEvent('change:' + key, value);
        }
      }, this);

      this._changed();
    },

    _setValue: function (key, value) {
      var attribute = this._attribute(key);

      if (!attribute) {
        return;
      }

      if (attribute.set) {
        attribute.set.call(this, value);
      } else {
        this._attributes[key] = value;
      }
    },

    toHash: function () {
      var hash = {
        type: this.type
      };

      _.each(this._filterAttributes(), function (attribute, name) {
        if (attribute.enabled && !attribute.enabled(this)) {
          return;
        }

        if (attribute.serialize) {
          attribute.serialize.call(this, hash, this._attributes);
        } else if (this._attributes.hasOwnProperty(name)) {
          hash[name] = this._attributes[name];
        }
      }, this);

      return mapKeys(hash, V2_TO_V3_MAPPINGS);
    },

    unset: function (key, silent) {
      if (key in this._attributes) {
        delete this._attributes[key];

        if (!silent) {
          this._changed();
        }
      }
    },

    isEventWithProperty: function () {
      return this.hasMixin('event_with_property');
    },

    requiresProperty: function () {
      if (this.isEventWithProperty()) {
        return this.get('withProperty');
      } else {
        return this.hasMixin('property');
      }
    },

    isValid: function () {
      return !(
        _.chain(this._filterMixin().getErrors(this))
         .flatten()
         .compact()
         .some()
         .value()
      );
    },

    validate: function () {
      var validationContext = new ValidationContext(this);

      _.chain(this._filterMixin().getErrors(this))
        .flatten()
        .compact()
        .each(function (error) {
          validationContext.addError('filter', error);
        });

      validationContext.execute();

      return validationContext.isValid();
    },

    hasZeroWidthCondition: function () {
      return this.get('negate') || this._hasZeroFrequencyOccurrence();
    },

    _hasZeroFrequencyOccurrence () {
      switch (this.get('frequencyOccurrence')) {
        case 'exactly':
        case 'at_least':
          return this.get('frequencyValue') === 0;
        case 'at_most':
          return true;
        default:
          return false;
      }
    },

    _filterMixin: function () {
      return filterMixins[this.type];
    },

    _mixinNames: function () {
      return this._filterMixin().mixins;
    },

    _attribute: function (name) {
      return this._filterAttributes()[name];
    },

    _filterAttributes: function () {
      return this._filterMixin().attributes;
    }
  }, {
    defineFilter: function (type, mixins) {
      var filterDefinition = {
        type: type,
        mixins: [],
        attributes: {},
        defaultAttributes: {},
        parsers: [],
        validators: [],
        parse: function (attrs, product, scoreId) {
          // rename v1 types to v2 types
          attrs.type = attrs.type.replace('_filter', '');

          _.invoke(this.parsers, 'call', this, attrs, product, scoreId);
        },
        getErrors: function (node) {
          return _.invoke(this.validators, 'call', node);
        },
        getDefaultAttributes: function (filter) {
          return _.mapObject(this.defaultAttributes, function (value) {
            if (_.isFunction(value)) {
              return value(filter);
            }

            return value;
          });
        }
      };

      _.each(mixins, function (mixin) {
        filterDefinition.mixins.push(mixin.name);
        _.extend(filterDefinition.attributes, mixin.attributes);

        if (mixin.parse) {
          filterDefinition.parsers.push(mixin.parse);
        }

        if (mixin.hasError) {
          filterDefinition.validators.push(mixin.hasError);
        }

        if (mixin.defaultAttributes) {
          _.extend(filterDefinition.defaultAttributes, mixin.defaultAttributes);
        }

        ALL_PROPERTY_NAMES = _.uniq(ALL_PROPERTY_NAMES.concat(_.keys(mixin.attributes)));
      });

      filterMixins[type] = filterDefinition;

      nodeTypes[type] = Filter;
    }
  });

  // filters
  Filter.defineFilter('none', []);
  Filter.defineFilter('event', [BaseMixin, EventMixin, FrequencyMixin, DateRangeMixin, EventWithPropertyMixin, PropertyMixin, ValueMixin]);
  Filter.defineFilter('property', [BaseMixin, PropertyMixin, ValueMixin]);
  Filter.defineFilter('group_trait', [BaseMixin, PropertyMixin, ValueMixin]);
  Filter.defineFilter('first_value', [BaseMixin, PropertyMixin, ValueMixin, FunnelDisallowedMixin]);
  Filter.defineFilter('current_value', [BaseMixin, PropertyMixin, ValueMixin, FunnelDisallowedMixin]);
  Filter.defineFilter('population', [BaseMixin, PopulationMixin]);
  Filter.defineFilter('proxyParticle', [ProxyParticleMixin, FrequencyMixin, DateRangeMixin]);
  Filter.defineFilter('signed_up_at', [BaseMixin, DateRangeMixin]);
  Filter.defineFilter('score', [BaseMixin, ScoreMixin, ValueMixin]);
  Filter.defineFilter('score_trend', [BaseMixin, ScoreMixin, ValueMixin]);

  // "view people" filters
  Filter.defineFilter('ab_test', [ABTestMixin, RawDateRangeMixin, FunnelDisallowedMixin]);
  Filter.defineFilter('cohort', [CohortMixin, RawDateRangeMixin, FunnelDisallowedMixin]);
  Filter.defineFilter('path', [PathMixin, RawDateRangeMixin, FunnelDisallowedMixin]);

  // v2 uses event/property instead of event_filter/property
  // maintain backwards compatibility by creating a copy under the old names
  filterMixins.event_filter = filterMixins.event;
  nodeTypes.event_filter = Filter;

  filterMixins.property_filter = filterMixins.property;
  nodeTypes.property_filter = Filter;

  // Proxy Particles serialize to their query state. Map proxy names to
  // the the proxy particle class
  ProxyParticle.ALL_PROXY_IDS.forEach(id => {
    filterMixins[id] = filterMixins.proxyParticle;
    nodeTypes[id] = Filter;
  });

  // parsing
  nodeTypes[AND] = List;
  nodeTypes[OR] = List;
  nodeTypes[THEN] = List;
  nodeTypes[VS] = List;

  function parseNode (obj, product, scoreId, isRoot) {
    var node,
        NodeClass = nodeTypes[obj.type];

    obj = mapKeys(obj, V3_TO_V2_MAPPINGS);

    if (NodeClass) {
      if (filterMixins[obj.type]) {
        filterMixins[obj.type].parse(obj, product, scoreId);
      }

      if (isListType(obj.type)) {
        obj.operands = _.map(obj.operands, function (operand) {
          return parseNode(operand, product, scoreId);
        });
      }

      node = new NodeClass(obj);

      if (isRoot && obj.scope) {
        node.scope = obj.scope
      }

      if (isRoot && obj.options) {
        node.options = obj.options;
      }

      return node;
    }
  }

  function parse (filter, product, scoreId) {
    if (typeof filter === 'string') {
      filter = JSON.parse(filter);
    }

    return parseNode(filter, product, scoreId, true);
  }

  function serialize (filter) {
    return {
      version: VERSION,
      filter: filter.toHash()
    };
  }

  return {
    // constants
    ALL_PROPERTY_NAMES,

    // classes
    List,
    Filter,

    // methods
    parse,
    serialize
  };
})();

export default Filters;
