const BaseMixin = {
  name: 'base',
  defaultAttributes: {
    negate: false
  },
  attributes: {
    negate: {
      set (value) {
        this._attributes.negate = !!value;
      }
    }
  }
};

export default BaseMixin;
