import _ from 'underscore';
import Backbone from 'backbone';
import BaseCollection from 'collections/base_collection';

const BaseModel = Backbone.Model.extend(
  {
    url: function() {
      const url = Backbone.Model.prototype.url.apply(this, arguments);
      return url + '.json';
    }
  },
  {
    collectionForProduct: function(product, opts) {
      let options;
      let url;
      const config = opts || {};
      let collectionKey = product.id;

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

        this._productCollections[collectionKey] = new BaseCollection(
          [],
          options
        );
        this._productCollections[collectionKey].product = product;

        if (url) {
          this._productCollections[collectionKey].url = url;
        }
      }

      return this._productCollections[collectionKey];
    },

    collectionOptions: function(/* product */) {
      return {};
    }
  }
);

export default BaseModel;
