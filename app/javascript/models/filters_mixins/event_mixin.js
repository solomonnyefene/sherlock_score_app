import FilterMixinHelpers from './filter_mixin_helpers';

const EventMixin = {
  name: 'event',
  parse: function (attrs, product) {
    FilterMixinHelpers.parseEvent(attrs, product, 'event', true);
  },
  hasError: function () {
    return FilterMixinHelpers.validateEvent(this, 'event');
  },
  attributes: {
    event: FilterMixinHelpers.eventAttribute({ attrName: 'event' })
  }
};

export default EventMixin;
