const RawDateRangeMixin = {
  name: 'date_time_range',

  attributes: {
    dateRange: {
      set (dateRange) {
        // only allow setting during construction
        if (!this._initialized) {
          this._attributes.dateRange = dateRange;
        }
      }
    }
  }
};

export default RawDateRangeMixin;
