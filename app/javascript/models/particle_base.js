import BaseModel from 'models/base_model';
import moment from 'moment';

var ParticleBase = BaseModel.extend({
  constructor: function () {
    BaseModel.apply(this, arguments);
    this.key = this.type + '-' + this.id;
  },

  getName: function () {
    return this.get('name');
  },

  getDisplayName: function () {
    return this.get('utf8_display_name');
  },

  getIndex: function () {
    return this.get('index');
  },

  /**
   * Return the first_used timestamp as a moment object. By default, we return
   * the date in the browser's local timezone (inProductTimezone = false).
   * However, in some cases we need the date to be in the product's timezone
   * (inProductTimezone = true), e.g. for JohnTime.
   *
   * @param {Boolean} inProductTimezone - return the date in the product's tz
   * @return {moment} The first_used date.
   */
  getFirstUsed: function (inProductTimezone = false) {
    if (this.has('first_used')) {
      const date = moment(this.get('first_used'));

      if (inProductTimezone) {
        const product = this.collection && this.collection.product;

        if (!product) {
          throw new Error('Must have product to get timezone for particle.');
        }

        date.tz(product.getTimezone());
      }

      return date;
    }
  },

  /**
   * Return the last_used timestamp as a moment object. By default, we return
   * the date in the browser's local timezone (inProductTimezone = false).
   * However, in some cases we need the date to be in the product's timezone
   * (inProductTimezone = true), e.g. for JohnTime.
   *
   * @param {Boolean} inProductTimezone - return the date in the product's tz
   * @return {moment} The last_used date.
   */
  getLastUsed: function (inProductTimezone = false) {
    if (this.has('last_used')) {
      const date = moment(this.get('last_used'));

      if (inProductTimezone) {
        const product = this.collection && this.collection.product;

        if (!product) {
          throw new Error('Must have product to get timezone for particle.');
        }

        date.tz(product.getTimezone());
      }

      return date;
    }
  },

  getFirstSentAt: function () {
    if (this.has('first_sent_at')) {
      return moment(this.get('first_sent_at'));
    }
  },

  getLastSentAt: function () {
    if (this.has('last_sent_at')) {
      return moment(this.get('last_sent_at'));
    }
  },

  isEvent: function () {
    return this.type === 'event';
  },

  isProperty: function () {
    return this.type === 'property';
  },

  serialize: function () {
    return {
      type: this.type,
      id: this.id
    };
  }
});

export default ParticleBase;
