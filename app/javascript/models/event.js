import { contains, keys } from 'underscore';
import Backbone from 'backbone';
import ParticleBase from 'models/particle_base';
import ValidationContext from 'util/validation_context';
import { QUERY_API_V3_ROOT } from 'config';

const VISITED_SITE_INDEX = 1;
const PAGE_VIEW_INDEX = 3;

/**
 * @constant
 * @type {Object}
 * @property {int} - Event index
 * @property {Array} - Calculated properties assigned to event index
 */
const EVENT_CALCULATED_PROPERTIES = {
  [VISITED_SITE_INDEX]: [
    '__channel',
    '__channel_with_source',
    '__channel_source',
    '__new_vs_returning',
    '__km_referrer'
  ],
  [PAGE_VIEW_INDEX]: ['__km_previous_page']
};

const KM_EVENTS = {
  'visited site': true,
  'search engine hit': true,
  'ad campaign hit': true,
  'page view': true,
  'km message bounce': true,
  'km message clicked': true,
  'km message delivered': true,
  'km message dropped': true,
  'km message opened': true,
  'km message received': true,
  'km message spam report': true
};

const KM_EVENT_NAMES = keys(KM_EVENTS);

const Event = ParticleBase.extend({
  type: 'event',

  urlRoot: function () {
    return '/events';
  },

  supportsScanning: function () {
    return true;
  },

  hasCalculatedProperty (propertyIndex) {
    const index = this.getIndex();
    const { product } = this.collection;

    const calculatedProperties = product.calculatedProperties();
    const isCalculatedProperty = calculatedProperties.some(property => property.get('index') === propertyIndex);
    const isValidIndex = index === VISITED_SITE_INDEX || index === PAGE_VIEW_INDEX;

    if (!isCalculatedProperty || !isValidIndex) {
      return false;
    }

    return contains(EVENT_CALCULATED_PROPERTIES[index], propertyIndex);
  },

  hasPropertyIndex (propertyIndex) {
    const indices = this.get('property_indices') || [];
    const containsCalculatedProperty = this.hasCalculatedProperty(propertyIndex);
    const containsProperty = contains(indices, propertyIndex);

    return containsCalculatedProperty || containsProperty;
  },

  hasProperties () {
    const indices = this.get('property_indices') || [];
    return !!indices.length;
  },

  validate: function () {
    var errors,
        validation = new ValidationContext(this);

    if (!this.getDisplayName()) {
      validation.addError('utf8_display_name', 'Please enter an event name.');
    }

    errors = validation.execute();

    if (validation.hasErrors()) {
      return errors;
    }
  },

  isKMEvent () {
    return !!KM_EVENTS[this.getName()];
  }
}, {
  collectionOptions: function (product, config) {
    return {
      url: `${QUERY_API_V3_ROOT}products/${product.get('km_product_id')}/events?limit=100000&show_hidden=${config.showHidden ? 1 : 0}`
    };
  },

  exportCsvUrl: function (product, config) {
    var url = '/app/products/' + product.get('guid') + '/events.csv';

    if (config.showHidden) {
      url += '?show_hidden=1';
    }

    return url;
  },

  KM_EVENT_NAMES
});

export default Event;
