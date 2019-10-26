import _ from 'underscore';

function makeConstructor(constructor) {
  return function() {
    if (constructor) {
      constructor.apply(this, arguments);
    }
  };
}

export const copyPrototype = function(from) {
  function Constructor() {}
  Constructor.prototype = from.prototype;
  return new Constructor();
};

export const createClass = function(proto, classMethods, _super) {
  proto = proto || {};

  let constructor;
  let klass;

  if (proto.hasOwnProperty('constructor')) {
    constructor = proto.constructor;
  } else if (_super && _super.prototype.constructor) {
    constructor = _super.prototype.constructor;
  }

  klass = makeConstructor(constructor);

  if (_super) {
    klass.prototype = copyPrototype(_super);
  }

  klass.extend = extend;
  _.extend(klass.prototype, proto);
  klass.prototype.constructor = klass;

  if (_super && _super._classMethods) {
    _.each(_super._classMethods, function(methodName) {
      klass[methodName] = _super[methodName];
    });
  }

  if (classMethods) {
    klass._classMethods = (_super && _super._classMethods) || [];
    _.each(classMethods, function(method, name) {
      klass[name] = method;
      klass._classMethods.push(name);
    });

    klass._classMethods = _.uniq(klass._classMethods);
  }

  return klass;
};

export const extend = function(proto, classMethods) {
  return createClass(proto, classMethods, this);
};
