import Event from 'models/event';
import Property from 'models/property';
import ProxyParticle from 'models/proxy_particle';
import { noop } from 'underscore';

function parseParticle (particleName, attrs, product, attrName, parseLegacy) {
  // v3 uses particle attrName
  if (typeof attrs[attrName] === 'string') {
    const particle = product[`find${particleName}Named`](attrs[attrName]);

    if (particle) {
      attrs[attrName] = particle;

      return;
    }

  // v2 used particle index, stored under attribute name
  } else if (typeof attrs[attrName] === 'number') {
    const particle = product[`find${particleName}ByIndex`](attrs[attrName]);

    if (particle) {
      attrs[attrName] = particle;

      return;
    }
  }

  if (parseLegacy && attrs.hasOwnProperty(`${attrName}Id`)) {
    // v1 used particle ID, stored as {particle}Id
    const particle = product[`find${particleName}ById`](attrs[`${attrName}Id`]);

    if (particle) {
      attrs[attrName] = particle;
    }
  }
}

function particleAttribute (klass, { attrName, skipSerialize }) {
  return {
    set: function (particle) {
      if (particle instanceof klass) {
        this._attributes[attrName] = particle;
      }
    },
    serialize: function (hash) {
      if (skipSerialize(this)) {
        return;
      }

      if (klass === ProxyParticle) {
        hash.type = this._attributes[attrName].get('id');
        return;
      }

      if (this._attributes[attrName] instanceof klass) {
        hash[attrName] = this._attributes[attrName].get('index');
      }
    }
  };
}

function parseEvent (attrs, product, attrName = 'event', parseLegacy = false) {
  parseParticle('Event', attrs, product, attrName, parseLegacy);
}

function parseProperty (attrs, product, attrName = 'property', parseLegacy = false) {
  parseParticle('Property', attrs, product, attrName, parseLegacy);
}

function parseProxyParticle (attrs) {
  Object.assign(attrs, {
    proxyParticle: ProxyParticle.findType(attrs.type),
    type: 'proxyParticle'
  });
}

function validateEvent (filter, attrName = 'event') {
  if (!(filter.get(attrName) instanceof Event)) {
    return `no ${attrName} selected`;
  }
}

function validateProperty (filter, attrName = 'property') {
  if (!(filter.get(attrName) instanceof Property)) {
    return `no ${attrName} selected`;
  }
}

function eventAttribute ({ attrName = 'event', skipSerialize = noop }) {
  return particleAttribute(Event, { attrName, skipSerialize });
}

function propertyAttribute ({ attrName = 'property', skipSerialize = noop }) {
  return particleAttribute(Property, { attrName, skipSerialize });
}

function proxyParticleAttribute ({ attrName = 'property', skipSerialize = noop }) {
  return particleAttribute(ProxyParticle, { attrName, skipSerialize });
}

export default {
  parseEvent,
  parseProperty,
  parseProxyParticle,
  validateEvent,
  validateProperty,
  eventAttribute,
  propertyAttribute,
  proxyParticleAttribute
};
