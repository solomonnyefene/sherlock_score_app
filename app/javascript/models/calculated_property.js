import Property from 'models/property';

var CalculatedProperty = Property.extend({
  propertyType: 'calculated',

  isSupportedForProduct: function (product) {
    const hasVisitedSiteEvent = !!product.getVisitedSiteEvent();
    const hasPageViewEvent = !!product.getPageViewEvent();

    switch (this.get('index')) {
      case '__km_referrer':
        // needs visited site event + referrer property
        return hasVisitedSiteEvent;

      case '__km_previous_page':
        // needs referrer property
        return hasPageViewEvent;

      case '__channel':
      case '__channel_with_source':
      case '__channel_source':
      case '__new_vs_returning':
        // these depend on juSt visited site event;
        return hasVisitedSiteEvent;

      default:
        // should never happen, but assume it's not supported
        return false;
    }
  },

  // only channel calculated properties can be scanned
  supportsScanning: function () {
    return this.isChannelProperty();
  },

  isChannelProperty: function () {
    return this.get('index').indexOf('__channel') === 0;
  },

  hasNumberValues: function () {
    return false;
  },

  hasTextValues: function () {
    return true;
  }
});

export default CalculatedProperty;
