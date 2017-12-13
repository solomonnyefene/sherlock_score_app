import _ from 'underscore';
import BaseModel from './base_model';
import Event from 'models/event';
import Property from 'models/property';
import DeferredUtil from 'util/deferred';
import ProductFilter from 'models/product_filter';
import Score from 'models/score';

const PRODUCT_MODELS = {
  Event,
  Property,
  ProductFilter
};

const Product = BaseModel.extend({
  urlRoot: '/products',

  initialize ({ site_settings = [] }) {
    this._collectionDeferreds = {};
  },

  getQueryAuth: function () {
    return `Basic ${this.get('query_api_auth')}`;
  },

  getVisitedSiteEvent: function () {
    return this.findEventNamed('visited site');
  },

  getPageViewEvent: function () {
    return this.findEventNamed('page view');
  },

  getReferrerProperty: function () {
    return this.findPropertyNamed('referrer');
  },

  canEdit: function () {
    return this.get('can_edit');
  },

  loadCollection: function (type) {
    if (!PRODUCT_MODELS[type]) {
      return DeferredUtil.rejected('Invalid collection type: ' + type);
    }

    if (!this._collectionDeferreds[type]) {
      this._collectionDeferreds[type] = this._loadCollection(type);
    }

    return this._collectionDeferreds[type];
  },

  _loadCollection: function (type) {
    var product = this,
        Model = PRODUCT_MODELS[type],
        collection = Model.collectionForProduct(product);

    return collection.load().then(function () {
      return collection;
    });
  },

  getFilters: function () {
    return ProductFilter.collectionForProduct(this);
  },

  getEvents: function () {
    return Event.collectionForProduct(this);
  },

  getProperties: function () {
    return Property.collectionForProduct(this);
  },

  getPropertiesByNames: function (names, allowNulls) {
    const properties = Property.collectionForProduct(this);
    const foundProperties = [];

    names.forEach(name => {
      if (name) {
        const property = properties.findWhere({ name });

        if (property) {
          foundProperties.push(property);
        }
      }
    });

    return foundProperties;
  },

  findEventById: function (id) {
    return this.getEvents().get(id);
  },

  findEventByIndex: function (index) {
    return this.getEvents().findWhere({ index: index });
  },

  findEventNamed: function (name) {
    return this.getEvents().findWhere({ name: name.toLowerCase() });
  },

  findPropertyById: function (id) {
    return this.getProperties().get(id);
  },

  findPropertyByIndex: function (index) {
    if (typeof index === 'string') {
      return this.calculatedProperties().findWhere({ index: index });
    } else {
      return this.getProperties().findWhere({ index: index });
    }
  },

  loadProperty: function (input) {
    if (typeof input === 'string') {
      return this.findPropertyNamed(input);
    } else if (input.type) {
      return this.findCombinedPropertyById(input.id);
    }
  },

  findPropertyNamed: function (name) {
    name = String(name).toLowerCase();

    return this.calculatedProperties().findWhere({ name }) ||
      this.getProperties().findWhere({ name });
  },

  findCombinedPropertyById: function (id) {
    return this.calculatedProperties().get(id) ||
      this.findPropertyById(id);
  }
});

export default Product;
