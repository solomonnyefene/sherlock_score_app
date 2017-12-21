import { each, extend, toArray, rest, isFunction } from 'underscore';
import Backbone from 'backbone';

// See the CollectionListener for the newer preferred interface for React mixins.
// PropListener and BackboneListener should eventually be re-written with this
// newer interface in mind.

const PropListener = {
  componentWillMount () {
    each(this._propListeners, function (methodName, propName) {
      if (propName in this.props) {
        this[methodName].call(this, this.props[propName], undefined, this.props);
      }
    }, this);
  },

  componentWillReceiveProps (nextProps) {
    each(this._propListeners, function (methodName, propName) {
      if (propName in nextProps && nextProps[propName] !== this.props[propName]) {
        this[methodName].call(this, nextProps[propName], this.props[propName], nextProps);
      }
    }, this);
  }
};

const BackboneListener = extend({
  getInitialState () {
    var state = {};

    each(this._backboneListeners, function (events, propName) {
      var prop = this.props[propName];
      this._loadBindingsIntoState(prop, events, state);
    }, this);

    return state;
  },

  componentWillMount () {
    each(this._backboneListeners, function (events, propName) {
      var prop = this.props[propName];

      if (prop) {
        this._registerListeners(prop, events);
      }
    }, this);
  },

  _registerListeners (prop, events) {
    each(events, function (method, event) {
      var fn;

      switch (event) {
        case '__autoBindProps':
          // auto-bind any change to model to update relevant state properties
          fn = this._autoBindListener(prop, method);
          event = 'change';
          break;

        default:
          fn = this[method];
          break;
      }

      this.listenTo(prop, event, fn);
    }, this);
  },

  _autoBindListener (prop, attributes) {
    return function () {
      this.setState(prop.pick(attributes));
    }.bind(this);
  },

  _loadBindingsIntoState (prop, events, state) {
    if (prop) {
      each(events.__autoBindProps, function (attribute) {
        state[attribute] = prop.get(attribute);
      });
    }
  },

  componentWillUnmount () {
    this.stopListening();
  },

  componentWillReceiveProps (nextProps) {
    var state = {};

    each(this._backboneListeners, function (events, propName) {
      var prop = this.props[propName];

      if (prop !== nextProps[propName]) {
        if (prop) {
          this.stopListening(prop);
        }

        if (nextProps[propName]) {
          this._loadBindingsIntoState(nextProps[propName], events, state);
          this._registerListeners(nextProps[propName], events);
        }
      }
    }, this);

    this.setState(state);
  }
}, Backbone.Events);

// This mixin pattern is the preferred pattern moving forward. it doesn't muddy
// up the component's namespace by adding things like _backboneListeners or
// _propListeners.
const CollectionListener = function (propName, options) {
  options = options || {};
  var stateName = options.stateName || propName;

  function startListening (component, prop) {
    if (prop) {
      component.listenTo(prop, 'add remove change reset', function () {
        updateCollectionItems(component, prop);
      });
    }

    // update collection items, if prop is undefined, will set empty state
    updateCollectionItems(component, prop);
  }

  function stopListening (component, prop) {
    if (prop) {
      component.stopListening(prop);
    }
  }

  function updateCollectionItems (component, prop) {
    var items = [],
        state = {};

    // set an empty state if no collection provided
    if (prop) {
      items = prop.slice();

      if (options.sorter) {
        items.sort(options.sorter);
      }
    }

    state[stateName] = items;
    component.setState(state);
  }

  return {
    componentWillMount () {
      startListening(this, this.props[propName]);
    },

    componentWillUnmount () {
      stopListening(this, this.props[propName]);
    },

    componentWillReceiveProps (nextProps) {
      if (this.props[propName] !== nextProps[propName]) {
        stopListening(this, this.props[propName]);
        startListening(this, nextProps[propName]);
      }
    }
  };
};

const DEFAULT_PROMISE_STATE_NAME = 'loading';
const PromisedState = {
  promisedState (promise, stateName) {
    var self = this;

    stateName = stateName || DEFAULT_PROMISE_STATE_NAME;

    if (promise && promise.done) {
      var state = {};
      state[stateName] = true;
      this.setState(state);

      promise.always(function () {
        var doneState = {};

        if (self.isMounted()) {
          doneState[stateName] = false;
          self.setState(doneState);
        }
      });
    }
  },

  promisedCallback () {
    var args = toArray(arguments);
    args.splice(1, 0, DEFAULT_PROMISE_STATE_NAME);
    this.namedPromiseCallback.apply(this, args);
  },

  namedPromiseCallback (callbackName, stateName) {
    var promise,
        args = rest(arguments, 2);

    if (isFunction(this.props[callbackName])) {
      promise = this.props[callbackName].apply(this.props, args);

      this.promisedState(promise, stateName);

      return promise;
    }
  },

  promisedHandler () {
    var self = this,
        args = [].slice.call(arguments);

    return function () {
      return self.promisedCallback.apply(self, args.concat([].slice.call(arguments)));
    };
  }
};

const ComponentUtils = {
  getInitialState () {
    return {};
  },

  _modelSetter (model, key) {
    return function (value) {
      this.props[model].set(key, value);
    }.bind(this);
  },

  _modelOptionSetter (model, key) {
    return function (option) {
      this.props[model].set(key, option.key);
    }.bind(this);
  },

  _stateSetter (key) {
    return function (value) {
      var state = {};
      state[key] = value;
      this.setState(state);
    }.bind(this);
  }
};

export default {
  BackboneEvents: Backbone.Events,
  PropListener,
  BackboneListener,
  CollectionListener,
  PromisedState,
  ComponentUtils
};
