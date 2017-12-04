const EventWithPropertyMixin = {
  name: 'event_with_property',
  attributes: {
    withProperty: {
      set: function (value) {
        this._attributes.withProperty = !!value;
      }
    }
  }
};

export default EventWithPropertyMixin;
