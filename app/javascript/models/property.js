import Backbone from 'backbone';
import ParticleBase from 'models/particle_base';
import ValidationContext from 'util/validation_context';
import { QUERY_API_V3_ROOT } from 'config';

var DEFAULT_TYPE = 'automatic';

var Property = ParticleBase.extend({
  type: 'property',
  propertyType: 'property',

  urlRoot: function () {
    return '/app/properties';
  },

  getType: function () {
    return this.get('specified_type') || DEFAULT_TYPE;
  },

  isAutomatic: function () {
    return this.getType() === 'automatic';
  },

  hasNumberValues: function () {
    if (this.isAutomatic()) {
      return this.get('like_number') / this.get('total') > 0.25;
    } else {
      return this.getType() === 'number';
    }
  },

  hasTextValues: function () {
    if (this.get('name') === '__kmid') {
      return true;
    }

    if (this.isAutomatic()) {
      return (this.get('like_text') + this.get('like_neither')) / this.get('total') > 0.25;
    }

    return this.getType() === 'text';
  },

  supportsScanning: function () {
    return true;
  },

  isCustomerId () {
    return this.get('name') === '__kmid';
  },

  validate: function () {
    var errors,
        validation = new ValidationContext(this);

    if (!this.getDisplayName()) {
      validation.addError('utf8_display_name', 'Please enter a property name.');
    }

    errors = validation.execute();

    if (validation.hasErrors()) {
      return errors;
    }
  }
}, {
  DEFAULT_TYPE: DEFAULT_TYPE,
  TYPE_OPTIONS: [
    { key: 'automatic', name: 'Automatic' },
    { key: 'text', name: 'Text' },
    { key: 'number', name: 'Number' }
  ],

  collectionOptions: function (product, config) {
    var url = `${QUERY_API_V3_ROOT}products/${product.get('km_product_id')}/properties?limit=100000&show_hidden=0`
    if (config.showHidden) {
      url += '&show_hidden=1';
    }

    return {
      url: url
    };
  },

  exportCsvUrl: function (product, config) {
    var url = '/app/products/' + product.get('guid') + '/properties.csv';

    if (config.showHidden) {
      url += '?show_hidden=1';
    }

    return url;
  }
});

export default Property;
