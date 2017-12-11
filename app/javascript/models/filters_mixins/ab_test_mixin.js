import FilterMixinHelpers from './filter_mixin_helpers';

const VARIATION_PROP = 'variation_property';
const CONVERSION_EVENT = 'conversion_event';

const AbTestMixin = {
  name: 'ab_test',

  defaultAttributes: {
    conversions: false,
    all_people: false
  },

  parse: function (attrs, product) {
    FilterMixinHelpers.parseEvent(attrs, product, CONVERSION_EVENT);
    FilterMixinHelpers.parseProperty(attrs, product, VARIATION_PROP);
  },

  hasError: function () {
    return (
      FilterMixinHelpers.validateEvent(this, CONVERSION_EVENT)
      || FilterMixinHelpers.validateProperty(this, VARIATION_PROP)
    );
  },

  attributes: {
    [VARIATION_PROP]: FilterMixinHelpers.propertyAttribute({ attrName: VARIATION_PROP }),
    [CONVERSION_EVENT]: FilterMixinHelpers.eventAttribute({ attrName: CONVERSION_EVENT }),
    conversions: {
      serialize: function (hash, attrs) {
        hash.conversions = !!attrs.conversions;
      }
    },
    all_people: {},
    variation: {}
  }
};

export default AbTestMixin;
