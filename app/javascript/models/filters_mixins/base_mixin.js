const BaseMixin = {
  name: 'base',
  defaultAttributes: {
    negate: false,
    scopes: ["user", "account"] // Has to match `event` filter?
  },
  hasError: function () {
    const scope = this.getRootNode().scope
    if (!this.get('scopes').includes(scope)) {
      return `not a valid ${scope} segment filter type`;
    }
  },
  attributes: {
    negate: {
      set (value) {
        this._attributes.negate = !!value;
      }
    },
    scopes: {
      set (value) {
        this._attributes.scopes = value;
      }
    }
  }
};

export default BaseMixin;
