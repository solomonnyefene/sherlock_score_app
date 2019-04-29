import _ from 'underscore';
import BaseModel from './base_model';
import Property from 'models/property';

const Product = BaseModel.extend({
  urlRoot: '/products',

  initialize ({ site_settings = [] }) {
    this._collectionDeferreds = {};
  },

  getProperties: function () {
    return Property.collectionForProduct(this);
  },
});

export default Product;
