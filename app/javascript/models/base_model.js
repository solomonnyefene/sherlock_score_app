import _ from 'underscore';
import $ from 'jquery';
import Backbone from 'backbone';
import BaseCollection from 'collections/base_collection';

var BaseModel = Backbone.Model.extend({
  url: function () {
    var url = Backbone.Model.prototype.url.apply(this, arguments);
    return url + '.json';
  }
}, {
  collectionForProduct: function (product, opts) {
    var options, url,
        config = opts || {},
        collectionKey = product.id;

    if (config.name) {
      collectionKey += '_' + config.name;
    }

    if (!this._productCollections) {
      this._productCollections = {};
    }

    if (!this._productCollections[collectionKey]) {
      options = this.collectionOptions(product, config);
      options.model = this;
      url = options.url;

      this._productCollections[collectionKey] = new BaseCollection([], options);
      this._productCollections[collectionKey].product = product;

      if (url) {
        this._productCollections[collectionKey].url = url;
      }
    }

    return this._productCollections[collectionKey];
  },

  collectionOptions: function (/* product */) {
    return {};
  },

  defineModel: function (id, model) {
    this._instances = this._instances || {};
    this._instances[model.id] = model;
  },

  loadById: function (id, attrs, skipCache) {
    var model,
        deferred = new $.Deferred(),
        self = this;

    this._instances = this._instances || {};
    attrs = attrs || {};
    attrs.id = id;

    if (this._instances[id] && !skipCache) {
      deferred.resolve(this._instances[id]);
    } else {
      model = new this(attrs);
      model.fetch({
        success: function (model) {
          self._instances[id] = model;
          deferred.resolve(model);
        },
        error: function () {
          deferred.reject();
        }
      });
    }

    return deferred;
  }
});

export default BaseModel;
