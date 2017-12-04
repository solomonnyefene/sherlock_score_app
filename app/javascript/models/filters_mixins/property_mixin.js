import FilterMixinHelpers from './filter_mixin_helpers';

const PropertyMixin = {
  name: 'property',
  parse: function (attrs, product) {
    FilterMixinHelpers.parseProperty(attrs, product, 'property', true);
  },
  hasError: function () {
    return (this.requiresProperty() && FilterMixinHelpers.validateProperty(this, 'property'));
  },
  attributes: {
    property: FilterMixinHelpers.propertyAttribute({
      attrName: 'property',
      skipSerialize: filter => !filter.requiresProperty()
    })
  }
};

export default PropertyMixin;
