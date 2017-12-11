import $ from 'jquery';

const DeferredUtil = {
  resolved () {
    var deferred = new $.Deferred();
    deferred.resolve.apply(deferred, arguments);
    return deferred;
  },

  rejected () {
    var deferred = new $.Deferred();
    deferred.reject.apply(deferred, arguments);
    return deferred;
  }
};

export default DeferredUtil;
