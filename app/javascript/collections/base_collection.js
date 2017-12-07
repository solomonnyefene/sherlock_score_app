import _ from 'underscore';
import $ from 'jquery';
import Backbone from 'backbone';

var BaseCollection = Backbone.Collection.extend({
  initialize: function () {
    this._loadingDeferred = null;
  },

  load: function (options) {
    if (!this._loadingDeferred) {
      this._loadingDeferred = this.fetch({
        reset: true,
        ...options
      });
    }

    return this._loadingDeferred;
  },

  parse: function (resp) {
    if (resp.pagination) {
      this.pagination = resp.pagination;
    }

    if (resp.data) {
      return resp.data;
    }

    if (this.product) {
      resp.map(model => model.product = this.product);
    }

    return resp;
  },

  toOptions: function () {
    return _.map(this.toJSON(), function (list) {
      return {
        key:  list.id,
        name: list.name
      };
    });
  }
});

export default BaseCollection;
